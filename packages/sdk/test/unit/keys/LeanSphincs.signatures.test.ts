import { assert, describe, it } from "@effect/vitest"
import { LeanSphincs } from "@namera-ai/sdk"
import * as fs from "node:fs"

// The validator fixtures the Foundry tests send to LeanSphincsValidator, through Kernel too: the public API signs
// each hash as `hash ‖ 0x00000000` exactly as they were made.
const { validator } = JSON.parse(
  fs.readFileSync(new URL("../../../../../contracts/test/fixtures/lean-sphincs/vectors.json", import.meta.url), "utf8")
) as {
  readonly validator: {
    readonly seed: `0x${string}`
    readonly publicKey: `0x${string}`
    readonly signatures: Record<string, { readonly hash: `0x${string}`; readonly signature: `0x${string}` }>
  }
}

describe("LeanSphincs", () => {
  it("gives the validator fixtures' key and signatures", () => {
    const secretKey = validator.seed
    const publicKey = LeanSphincs.getPublicKey({ secretKey })
    assert.strictEqual(publicKey, validator.publicKey)
    for (const [name, { hash, signature }] of Object.entries(validator.signatures)) {
      assert.strictEqual(LeanSphincs.sign({ payload: hash, secretKey }), signature, name)
      assert.isTrue(LeanSphincs.verify({ payload: hash, publicKey, signature }), name)
    }
  })
})
