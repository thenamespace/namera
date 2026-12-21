import { assert, describe, it } from "@effect/vitest"
import { Keystore, LeanSphincs } from "@namera-ai/sdk"
import * as Effect_ from "@namera-ai/sdk/effect"
import { Effect } from "effect"

const payload = `0x${"5a".repeat(32)}` as const

describe("LeanSphincs owners", () => {
  it("makes an owner from a stored key, in the Promise and Effect APIs", async () => {
    const store = Keystore.memory()
    const key = await Keystore.create(store, { curve: "lean-sphincs" })
    const stored = await LeanSphincs.fromKeystore(store, { id: key.id })
    assert.strictEqual(stored.publicKey, key.publicKey)
    const signature = await stored.sign({ hash: payload })
    assert.isTrue(LeanSphincs.verify({ payload, publicKey: key.publicKey, signature }))

    const effect = await Effect.runPromise(Effect_.LeanSphincs.fromKeystore(store, { id: key.id }))
    assert.strictEqual(effect.publicKey, key.publicKey)
  })
})
