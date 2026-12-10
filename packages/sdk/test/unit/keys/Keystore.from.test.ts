import { assert, describe, it } from "@effect/vitest"
import { Key, Keystore, KeystoreError } from "@namera-ai/sdk"
import * as Hex from "ox/Hex"
import * as P256 from "ox/P256"
import * as PublicKey from "ox/PublicKey"
import * as Secp256k1 from "ox/Secp256k1"
import * as Signature from "ox/Signature"
import { recoverMessageAddress } from "viem"

import { conformance, digest, reasonOf, rejection, verifies } from "../../fixtures/keystores.test-utils.ts"

const secp256k1N = Secp256k1.noble.CURVE.n
const p256N = P256.noble.CURVE.n

// SubjectPublicKeyInfo prefix of an uncompressed secp256k1 key, as AWS KMS `GetPublicKey` returns it.
const secp256k1Spki = "0x3056301006072a8648ce3d020106052b8104000a034200"

/** A secp256k1 key held outside the SDK, as a KMS or wallet provider holds it. */
const providerKey = () => {
  const privateKey = Secp256k1.randomPrivateKey()
  const publicKey = PublicKey.toHex(Secp256k1.getPublicKey({ privateKey }))
  return { privateKey, publicKey, address: Key.address(keyWith(publicKey), "eip155") }
}

const keyWith = (publicKey: `0x${string}`, curve: Key.Curve = "secp256k1"): Key.Key => ({
  id: "kms-key",
  label: undefined,
  curve,
  publicKey,
  createdAt: 0
})

/** What AWS KMS returns: DER, no recovery byte, and a high `s` whenever the curve's raw signature has a low one. */
const kmsSignature = (privateKey: `0x${string}`, payload: `0x${string}`) => {
  const { r, s } = Secp256k1.sign({ payload, privateKey })
  return Signature.toDerHex({ r, s: secp256k1N - s })
}

/** A backend that holds one provisioned key: no create, list or remove. */
const provisioned = (options: {
  readonly key: Key.Key
  readonly sign: (digest: `0x${string}`) => `0x${string}`
}) =>
  Keystore.from({
    name: "kms",
    curves: [options.key.curve],
    get: (id) =>
      id === options.key.id
        ? Promise.resolve(options.key)
        : Promise.reject(KeystoreError.notFound({ store: { type: "custom" }, id })),
    sign: (_id, payload) => Promise.resolve(options.sign(payload))
  })

/** A full backend over the memory store, to run the conformance suite through `Keystore.from`. */
const overMemory = () => {
  const memory = Keystore.memory()
  return Keystore.from({
    curves: ["secp256k1", "ed25519", "p256"],
    create: (options) => Keystore.create(memory, options),
    get: (id) => Keystore.get(memory, { id }),
    list: () => Keystore.list(memory),
    remove: (id) => Keystore.remove(memory, { id }),
    sign: (id, payload) => Keystore.sign(memory, { id, digest: payload })
  })
}

conformance("from", overMemory, ["secp256k1", "ed25519", "p256"])

describe("Keystore.from: public keys", () => {
  it("accepts a SubjectPublicKeyInfo DER key (AWS KMS) and returns it uncompressed", async () => {
    const { address, privateKey, publicKey } = providerKey()
    const spki = `${secp256k1Spki}${publicKey.slice(2)}` as const
    const store = provisioned({ key: keyWith(spki), sign: (payload) => kmsSignature(privateKey, payload) })

    const key = await Keystore.get(store, { id: "kms-key" })
    assert.strictEqual(key.publicKey, publicKey)
    assert.strictEqual(Key.address(key, "eip155"), address)
  })

  it("accepts a compressed key (Turnkey) and a raw x ‖ y key", async () => {
    const { address, privateKey, publicKey } = providerKey()
    const compressed = PublicKey.toHex(PublicKey.compress(PublicKey.fromHex(publicKey)))
    const raw = `0x${publicKey.slice(4)}` as const

    for (const form of [compressed, raw]) {
      const store = provisioned({ key: keyWith(form), sign: (payload) => kmsSignature(privateKey, payload) })
      assert.strictEqual(Key.address(await Keystore.get(store, { id: "kms-key" }), "eip155"), address)
    }
  })

  it("fails with InvalidKey for a key that is not on the curve, on get and before signing", async () => {
    const offCurve = `0x04${"11".repeat(64)}` as const
    const store = provisioned({ key: keyWith(offCurve), sign: () => "0x" })

    assert.strictEqual(reasonOf(await rejection(Keystore.get(store, { id: "kms-key" })))._tag, "InvalidKey")
    assert.strictEqual(reasonOf(await rejection(Keystore.sign(store, { id: "kms-key", digest })))._tag, "InvalidKey")
  })
})

describe("Keystore.from: signatures", () => {
  it("turns a high-s DER secp256k1 signature into r ‖ s ‖ v with a low s", async () => {
    const { privateKey, publicKey } = providerKey()
    const store = provisioned({ key: keyWith(publicKey), sign: (payload) => kmsSignature(privateKey, payload) })

    const signature = await Keystore.sign(store, { id: "kms-key", digest })
    assert.strictEqual(signature.length, 132)
    assert.isTrue(Signature.fromHex(signature).s <= secp256k1N / BigInt(2))
    assert.isTrue(await verifies(keyWith(publicKey), signature))
  })

  it("recovers v for a 64-byte signature and ignores a wrong v", async () => {
    const { privateKey, publicKey } = providerKey()
    const sign = (payload: `0x${string}`) => {
      const { r, s, yParity } = Secp256k1.sign({ payload, privateKey })
      return Signature.toHex({ r, s, yParity: yParity === 0 ? 1 : 0 })
    }

    for (const form of [sign, (payload: `0x${string}`) => sign(payload).slice(0, 130) as `0x${string}`]) {
      const store = provisioned({ key: keyWith(publicKey), sign: form })
      assert.isTrue(await verifies(keyWith(publicKey), await Keystore.sign(store, { id: "kms-key", digest })))
    }
  })

  it("signs messages through toAccount with a KMS-shaped backend", async () => {
    const { address, privateKey, publicKey } = providerKey()
    const store = provisioned({ key: keyWith(publicKey), sign: (payload) => kmsSignature(privateKey, payload) })
    const account = await Keystore.toAccount(store, { id: "kms-key" })

    const signature = await account.signMessage({ message: "hello" })
    assert.strictEqual(await recoverMessageAddress({ message: "hello", signature }), address)
  })

  it("turns a high-s DER p256 signature into r ‖ s with a low s", async () => {
    const privateKey = P256.randomPrivateKey()
    const publicKey = PublicKey.toHex(P256.getPublicKey({ privateKey }))
    const store = provisioned({
      key: keyWith(publicKey, "p256"),
      sign: (payload) => {
        const { r, s } = P256.sign({ payload, privateKey })
        return Signature.toDerHex({ r, s: p256N - s })
      }
    })

    const signature = await Keystore.sign(store, { id: "kms-key", digest })
    assert.strictEqual(signature.length, 130)
    assert.isTrue(BigInt(`0x${signature.slice(66)}`) <= p256N / BigInt(2))
    assert.isTrue(await verifies(keyWith(publicKey, "p256"), signature))
  })

  it("fails with InvalidSignature for another key's signature, another digest's, or a malformed one", async () => {
    const { publicKey } = providerKey()
    const other = providerKey()
    const otherDigest = Hex.padLeft("0x01", 32)

    for (
      const sign of [
        (payload: `0x${string}`) => kmsSignature(other.privateKey, payload),
        () => kmsSignature(other.privateKey, otherDigest),
        () => "0x1234" as const
      ]
    ) {
      const store = provisioned({ key: keyWith(publicKey), sign })
      const error = await rejection(Keystore.sign(store, { id: "kms-key", digest }))
      assert.strictEqual(reasonOf(error)._tag, "InvalidSignature")
      assert.include((error as KeystoreError.KeystoreError).metaMessages, "Store: kms (custom)")
    }
  })
})

describe("Keystore.from: operations", () => {
  it("fails create, list and remove with Unsupported when the backend has none", async () => {
    const { privateKey, publicKey } = providerKey()
    const store = provisioned({ key: keyWith(publicKey), sign: (payload) => kmsSignature(privateKey, payload) })

    for (
      const [operation, attempt] of [
        ["create", () => Keystore.create(store, { curve: "secp256k1" })],
        ["list", () => Keystore.list(store)],
        ["remove", () => Keystore.remove(store, { id: "kms-key" })]
      ] as const
    ) {
      const reason = reasonOf(await rejection(attempt()))
      assert.strictEqual(reason._tag, "Unsupported")
      assert.strictEqual(reason._tag === "Unsupported" ? reason.operation : undefined, operation)
    }
  })

  it("aborts the backend's signal when the caller's aborts", async () => {
    const controller = new AbortController()
    let seen: AbortSignal | undefined
    const { publicKey } = providerKey()
    const store = Keystore.from({
      curves: ["secp256k1"],
      get: () => Promise.resolve(keyWith(publicKey)),
      sign: (_id, _digest, { signal }) => {
        seen = signal
        controller.abort(new Error("stop"))
        return new Promise(() => {})
      }
    })

    await rejection(Keystore.sign(store, { id: "kms-key", digest, signal: controller.signal }))
    assert.isTrue(seen?.aborted)
  })

  it("passes ApprovalRequired through with the provider's request id", async () => {
    const { publicKey } = providerKey()
    const store = Keystore.from({
      curves: ["secp256k1"],
      get: () => Promise.resolve(keyWith(publicKey)),
      sign: () => Promise.reject(KeystoreError.approvalRequired({ requestId: "activity-7" }))
    })

    const reason = reasonOf(await rejection(Keystore.sign(store, { id: "kms-key", digest })))
    assert.strictEqual(reason._tag, "ApprovalRequired")
    assert.strictEqual(reason._tag === "ApprovalRequired" ? reason.requestId : undefined, "activity-7")
  })

  it("tells sign what each digest is of", async () => {
    const { privateKey, publicKey } = providerKey()
    const requests: Array<Keystore.SignRequest> = []
    const store = Keystore.from({
      curves: ["secp256k1"],
      get: () => Promise.resolve(keyWith(publicKey)),
      sign: (_id, payload, { request }) => {
        requests.push(request)
        return Promise.resolve(kmsSignature(privateKey, payload))
      }
    })
    const account = await Keystore.toAccount(store, { id: "kms-key" })

    await Keystore.sign(store, { id: "kms-key", digest })
    await account.signMessage({ message: "hello" })
    await account.signTypedData({
      domain: { name: "Example", chainId: 1 },
      types: { Mail: [{ name: "contents", type: "string" }] },
      primaryType: "Mail",
      message: { contents: "hello" }
    })
    await account.signAuthorization!({ address: "0x0000000000000000000000000000000000000001", chainId: 1, nonce: 0 })
    await account.signTransaction({ chainId: 1, type: "eip1559", to: account.address, nonce: 0, gas: BigInt(21_000) })

    assert.deepStrictEqual(requests.map((request) => request.type), [
      "digest",
      "message",
      "typedData",
      "authorization",
      "transaction"
    ])
    assert.deepStrictEqual(requests[1], { type: "message", message: "hello" })
  })
})
