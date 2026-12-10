import { assert, describe, it } from "@effect/vitest"
import { LeanSphincs } from "@namera-ai/sdk"

const payload = `0x${"5a".repeat(32)}` as const

describe("LeanSphincs owners", () => {
  it("makes an owner from a secret key, which signs hashes as they are", async () => {
    const secretKey = LeanSphincs.randomSecretKey()
    const owner = LeanSphincs.toOwner(secretKey)
    assert.isTrue(LeanSphincs.isOwner(owner))
    assert.strictEqual(owner.publicKey, LeanSphincs.getPublicKey({ secretKey }))
    assert.strictEqual(await owner.sign({ hash: payload }), LeanSphincs.sign({ payload, secretKey }))
  })
})
