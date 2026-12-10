import * as Address from "ox/Address"
import * as Bytes from "ox/Bytes"
import * as Ed25519 from "ox/Ed25519"
import * as Hex from "ox/Hex"
import * as P256 from "ox/P256"
import * as PublicKey from "ox/PublicKey"
import * as Secp256k1 from "ox/Secp256k1"
import * as Signature from "ox/Signature"

import * as LeanSphincs from "../leanSphincs/scheme.ts"

/**
 * The key types: three curves, and leanSPHINCS, a post-quantum hash-based scheme (its private key is a 32-byte
 * seed).
 */
export type Curve = "secp256k1" | "ed25519" | "p256" | "lean-sphincs"

/**
 * The curves, in a stable order.
 *
 * @internal
 */
export const curves: ReadonlyArray<Curve> = ["secp256k1", "ed25519", "p256", "lean-sphincs"]

/**
 * A new private key on a curve.
 *
 * @internal
 */
export const generate = (curve: Curve): Hex.Hex => {
  // Every case returns 32 uniformly random bytes, a valid key of every type, so falling through to another case is not
  // observable.
  // Stryker disable ConditionalExpression: see above
  switch (curve) {
    case "secp256k1":
      return Secp256k1.randomPrivateKey()
    case "p256":
      return P256.randomPrivateKey()
    case "ed25519":
      return Ed25519.randomPrivateKey()
    case "lean-sphincs":
      return Hex.random(32)
  }
  // Stryker restore ConditionalExpression
}

/**
 * The public key of a private key: uncompressed (`0x04 ‖ x ‖ y`) for secp256k1 and p256, 32 bytes for ed25519, 36 for
 * leanSPHINCS (`P ‖ root`).
 *
 * @internal
 */
export const publicKey = (curve: Curve, privateKey: Hex.Hex): Hex.Hex => {
  switch (curve) {
    case "secp256k1":
      return PublicKey.toHex(Secp256k1.getPublicKey({ privateKey }))
    case "p256":
      return PublicKey.toHex(P256.getPublicKey({ privateKey }))
    case "ed25519":
      return Ed25519.getPublicKey({ privateKey })
    case "lean-sphincs":
      return Hex.fromBytes(LeanSphincs.signerOf(Bytes.fromHex(privateKey)).publicKey)
  }
}

/**
 * Signs a 32-byte digest as it is, without hashing or prefixing it: secp256k1 as `r ‖ s ‖ v` (65 bytes, `v` 27 or 28),
 * p256 as `r ‖ s` (64 bytes), ed25519 as its 64-byte signature, leanSPHINCS as its 5,646-byte signature of
 * `digest ‖ 0x00000000`. secp256k1 and p256 signatures have a low `s`.
 *
 * @internal
 */
export const sign = (curve: Curve, privateKey: Hex.Hex, digest: Hex.Hex): Hex.Hex => {
  switch (curve) {
    case "secp256k1":
      return Signature.toHex(Secp256k1.sign({ payload: digest, privateKey }))
    case "p256": {
      const { r, s } = P256.sign({ payload: digest, privateKey })
      return Hex.concat(Hex.fromNumber(r, { size: 32 }), Hex.fromNumber(s, { size: 32 }))
    }
    case "ed25519":
      return Ed25519.sign({ payload: digest, privateKey })
    case "lean-sphincs":
      return Hex.fromBytes(LeanSphincs.signHash(LeanSphincs.signerOf(Bytes.fromHex(privateKey)), Bytes.fromHex(digest)))
  }
}

/**
 * The EVM address of a secp256k1 public key, checksummed.
 *
 * @internal
 */
export const evmAddress = (publicKey: Hex.Hex): Address.Address =>
  Address.checksum(Address.fromPublicKey(PublicKey.fromHex(publicKey)))
