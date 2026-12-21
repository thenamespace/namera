import { assert, describe, it } from "@effect/vitest"
import { Keystore, KeystoreError, LeanSphincs } from "@namera-ai/sdk"
import * as Effect_ from "@namera-ai/sdk/effect"
import { Effect, Exit } from "effect"
import * as Hash from "ox/Hash"
import * as Hex from "ox/Hex"

import { keccak256 } from "@namera-ai/sdk/internal/core/leanSphincs/keccak"

const payload = `0x${"5a".repeat(32)}` as const

const thrown = (f: () => unknown) => {
  try {
    f()
  } catch (error) {
    return error
  }
  return assert.fail("expected a throw")
}

describe("LeanSphincs", () => {
  it("verifies only the signature of the payload under the key", () => {
    const secretKey = LeanSphincs.randomSecretKey()
    const publicKey = LeanSphincs.getPublicKey({ secretKey })
    const signature = LeanSphincs.sign({ payload, secretKey })
    assert.strictEqual(Hex.size(signature), 5646)
    assert.strictEqual(Hex.size(publicKey), 36)
    assert.isTrue(LeanSphincs.verify({ payload, publicKey, signature }))

    const other = LeanSphincs.getPublicKey({ secretKey: LeanSphincs.randomSecretKey() })
    const flipped = (at: number) => Hex.fromBytes(Hex.toBytes(signature).map((byte, i) => (i === at ? byte ^ 1 : byte)))
    for (
      const [name, options] of [
        ["another payload", { payload: `0x${"5b".repeat(32)}`, publicKey, signature }],
        ["another key", { payload, publicKey: other, signature }],
        ["the randomizer changed", { payload, publicKey, signature: flipped(0) }],
        ["a FORS opening changed", { payload, publicKey, signature: flipped(100) }],
        ["a counter changed", { payload, publicKey, signature: flipped(18 + 16 * 198 + 3) }],
        ["the top path changed", { payload, publicKey, signature: flipped(5645) }],
        ["a short signature", { payload, publicKey, signature: Hex.slice(signature, 0, 5645) }],
        ["a short payload", { payload: Hex.slice(payload, 0, 31), publicKey, signature }],
        ["not hex", { payload, publicKey: "0xzz", signature }]
      ] as const
    ) {
      assert.isFalse(LeanSphincs.verify(options as never), name)
    }
  })

  it("hashes with Keccak-256, across block boundaries", () => {
    for (const length of [0, 1, 31, 32, 64, 135, 136, 137, 271, 272, 273, 1072]) {
      const input = Uint8Array.from({ length }, (_, i) => (i * 131 + length) & 255)
      assert.strictEqual(Hex.fromBytes(keccak256(input)), Hash.keccak256(Hex.fromBytes(input)), `${length} bytes`)
    }
  })

  it("refuses a stored key of another curve, and malformed secret keys", async () => {
    const store = Keystore.memory()
    const key = await Keystore.create(store, { curve: "secp256k1" })
    const error = await LeanSphincs.fromKeystore(store, { id: key.id }).then(
      () => assert.fail("expected a rejection"),
      (error: unknown) => error
    )
    assert.isTrue(KeystoreError.isKeystoreError(error))
    assert.strictEqual((error as KeystoreError.KeystoreError).reason._tag, "CurveUnsupported")
    const exit = await Effect.runPromiseExit(Effect_.LeanSphincs.fromKeystore(store, { id: key.id }))
    assert.isTrue(Exit.isFailure(exit))

    assert.instanceOf(thrown(() => LeanSphincs.toOwner("0x01")), RangeError)
    assert.instanceOf(thrown(() => LeanSphincs.getPublicKey({ secretKey: `0x${"zz".repeat(32)}` })), RangeError)
    assert.isFalse(LeanSphincs.isOwner({ type: "leanSphincs" }))
  })
})
