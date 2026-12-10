import { assert, describe, it } from "@effect/vitest"
import * as fs from "node:fs"
import * as Hex from "ox/Hex"

import * as Scheme from "@namera-ai/sdk/internal/core/leanSphincs/scheme"

// ethereum/lean-sphincs's vectors, which the Foundry tests check against its `LeanSphincs.sol` and
// LeanSphincsValidator: the signer gives their keys and 36-byte-message signatures byte for byte.
const { accepted, rejected } = JSON.parse(
  fs.readFileSync(new URL("../../../../../contracts/test/fixtures/lean-sphincs/vectors.json", import.meta.url), "utf8")
) as Record<
  "accepted" | "rejected",
  ReadonlyArray<{
    readonly name: string
    readonly seed?: Hex.Hex
    readonly publicKey: Hex.Hex
    readonly message: Hex.Hex
    readonly signature: Hex.Hex
  }>
>

// A key takes most of a second to make: one test per key keeps each within the time limit.
const seeds = [...new Set(accepted.map((vector) => vector.seed!))]

describe("LeanSphincs", () => {
  for (const seed of seeds) {
    it(`gives the reference's key and signatures for seed ${seed.slice(0, 6)}…`, () => {
      const signer = Scheme.signer(Hex.toBytes(seed))
      for (const vector of accepted.filter((vector) => vector.seed === seed)) {
        assert.strictEqual(Hex.fromBytes(signer.publicKey), vector.publicKey, vector.name)
        const signature = Scheme.sign(signer, Hex.toBytes(vector.message))
        assert.strictEqual(Hex.fromBytes(signature), vector.signature, vector.name)
        assert.isTrue(Scheme.verify(signer.publicKey, Hex.toBytes(vector.message), signature), vector.name)
      }
    })
  }

  it("refuses the reference's forgeries", () => {
    for (const vector of rejected) {
      const verified = Scheme.verify(
        Hex.toBytes(vector.publicKey),
        Hex.toBytes(vector.message),
        Hex.toBytes(vector.signature)
      )
      assert.isFalse(verified, vector.name)
    }
  })
})
