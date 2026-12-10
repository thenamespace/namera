// Accepts the public keys and signatures managed signers return (KMS, HSMs, MPC providers) and turns them into the
// forms the rest of the SDK uses: uncompressed public keys, and `r ‖ s ‖ v` (secp256k1) or `r ‖ s` (p256) signatures
// with a low `s`, checked against the key.
import * as Ed25519 from "ox/Ed25519"
import * as Hex from "ox/Hex"
import * as P256 from "ox/P256"
import * as PublicKey from "ox/PublicKey"
import * as Secp256k1 from "ox/Secp256k1"
import * as Signature from "ox/Signature"

import * as LeanSphincs from "../leanSphincs/scheme.ts"
import type { Curve } from "./key.ts"

// SubjectPublicKeyInfo DER prefixes (algorithm identifier and BIT STRING header), as AWS KMS `GetPublicKey` and
// OpenSSL export them; the key bytes follow.
const spki: Record<Curve, ReadonlyArray<string>> = {
  secp256k1: [
    "3056301006072a8648ce3d020106052b8104000a034200",
    "3036301006072a8648ce3d020106052b8104000a032200"
  ],
  p256: [
    "3059301306072a8648ce3d020106082a8648ce3d030107034200",
    "3039301306072a8648ce3d020106082a8648ce3d030107032200"
  ],
  ed25519: ["302a300506032b6570032100"],
  "lean-sphincs": []
}

const stripSpki = (curve: Curve, hex: string): string => {
  for (const prefix of spki[curve]) {
    if (hex.startsWith(prefix)) return hex.slice(prefix.length)
  }
  return hex
}

const weierstrass = (curve: "secp256k1" | "p256") => curve === "secp256k1" ? Secp256k1.noble : P256.noble

/**
 * A public key in the SDK's form — uncompressed `0x04 ‖ x ‖ y` for secp256k1 and p256, 32 bytes for ed25519 — from
 * that form, a compressed key, a raw `x ‖ y`, or SubjectPublicKeyInfo DER. `undefined` when it is not a point on the
 * curve.
 *
 * @internal
 */
export const publicKey = (curve: Curve, value: string): Hex.Hex | undefined => {
  if (!/^0x[0-9a-fA-F]*$/.test(value)) return undefined
  const hex = stripSpki(curve, value.slice(2).toLowerCase())
  try {
    // A leanSPHINCS public key is any 36 bytes, `P ‖ root`.
    if (curve === "lean-sphincs") return hex.length === 72 ? `0x${hex}` : undefined
    if (curve === "ed25519") {
      if (hex.length !== 64) return undefined
      Ed25519.noble.ExtendedPoint.fromHex(hex)
      return `0x${hex}`
    }
    const point = weierstrass(curve).ProjectivePoint.fromHex(hex.length === 128 ? `04${hex}` : hex)
    point.assertValidity()
    return Hex.fromBytes(point.toRawBytes(false))
  } catch {
    return undefined
  }
}

const half = (n: bigint) => n >> BigInt(1)

// r and s from a 64- or 65-byte signature or DER; the recovery byte, if any, is ignored.
const rs = (value: string): { readonly r: bigint; readonly s: bigint } | undefined => {
  if (!/^0x[0-9a-fA-F]*$/.test(value)) return undefined
  const length = (value.length - 2) / 2
  try {
    if (length === 64 || length === 65) {
      return { r: BigInt(`0x${value.slice(2, 66)}`), s: BigInt(`0x${value.slice(66, 130)}`) }
    }
    if (value.slice(2, 4) === "30") {
      const { r, s } = Signature.fromDerHex(value as Hex.Hex)
      return { r, s }
    }
  } catch {
    return undefined
  }
  return undefined
}

/**
 * A signature in the SDK's form, checked against the key: secp256k1 `r ‖ s ‖ v` (65 bytes, low `s`, `v` recovered
 * from the public key, so a backend's own `v` doesn't matter), p256 `r ‖ s` (64 bytes, low `s`), ed25519 64 bytes.
 * Accepts 64- and 65-byte signatures and DER. `undefined` when it is malformed or is not the key's signature of
 * `digest` (`payload`, for a store that hashes the digest first).
 *
 * @internal
 */
export const signature = (
  curve: Curve,
  options: { readonly publicKey: Hex.Hex; readonly payload: Hex.Hex; readonly signature: string }
): Hex.Hex | undefined => {
  const { payload, publicKey: key } = options
  if (curve === "lean-sphincs") {
    if (!/^0x[0-9a-fA-F]{11292}$/.test(options.signature)) return undefined
    const value = options.signature.toLowerCase() as Hex.Hex
    return LeanSphincs.verifyHash(Hex.toBytes(key), Hex.toBytes(payload), Hex.toBytes(value)) ? value : undefined
  }
  if (curve === "ed25519") {
    if (!/^0x[0-9a-fA-F]{128}$/.test(options.signature)) return undefined
    const value = options.signature.toLowerCase() as Hex.Hex
    try {
      return Ed25519.verify({ payload, publicKey: key, signature: value }) ? value : undefined
    } catch {
      return undefined
    }
  }

  const parsed = rs(options.signature)
  const n = weierstrass(curve).CURVE.n
  if (parsed === undefined || parsed.r <= BigInt(0) || parsed.r >= n || parsed.s <= BigInt(0) || parsed.s >= n) {
    return undefined
  }
  const r = parsed.r
  const s = parsed.s > half(n) ? n - parsed.s : parsed.s

  try {
    if (curve === "p256") {
      const valid = P256.verify({
        payload,
        publicKey: PublicKey.fromHex(key),
        signature: { r, s, yParity: 0 }
      })
      return valid ? Hex.concat(Hex.fromNumber(r, { size: 32 }), Hex.fromNumber(s, { size: 32 })) : undefined
    }
    for (const yParity of [0, 1] as const) {
      const recovered = Secp256k1.recoverPublicKey({ payload, signature: { r, s, yParity } })
      if (PublicKey.toHex(recovered) === key.toLowerCase()) return Signature.toHex({ r, s, yParity })
    }
  } catch {
    return undefined
  }
  return undefined
}
