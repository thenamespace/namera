import { assert, describe, it } from "@effect/vitest"
import { SmartSession } from "@namera-ai/contracts"
import { Grant } from "@namera-ai/sdk"

// Kernel 3.3's nonce key for a validator: mode 0x00 ‖ type 0x01 (validator) ‖ the validator ‖ 2 free bytes, the lane.
const smartSession = "0x1111111111111111111111111111111111111111"

describe("Grant.laneNonceKey and Grant.laneOf", () => {
  it("map known lanes to Kernel's nonce key for Smart Sessions and back", () => {
    const table: ReadonlyArray<readonly [number, bigint]> = [
      [0, 0x0001_1111111111111111111111111111111111111111_0000n],
      [1, 0x0001_1111111111111111111111111111111111111111_0001n],
      [255, 0x0001_1111111111111111111111111111111111111111_00ffn],
      [256, 0x0001_1111111111111111111111111111111111111111_0100n],
      [65_535, 0x0001_1111111111111111111111111111111111111111_ffffn]
    ]

    for (const [lane, key] of table) {
      assert.strictEqual(Grant.laneNonceKey(lane, { smartSession }), key, `lane ${lane}`)
      assert.strictEqual(Grant.laneOf(key, { smartSession }), lane, `key of lane ${lane}`)
    }
    assert.strictEqual(Grant.lanes, 65_536)
  })

  it("name Namera's Smart Sessions deployment by default", () => {
    assert.strictEqual(
      Grant.laneNonceKey(3),
      (1n << 176n) | (BigInt(SmartSession.v1.address) << 16n) | 3n
    )
  })

  it("refuse lanes out of range and keys of other validators", () => {
    for (const lane of [-1, 65_536, 1.5, Number.NaN]) assert.isUndefined(Grant.laneNonceKey(lane), `lane ${lane}`)
    // An owner's operation (nonce key 0) and another Smart Sessions deployment.
    assert.isUndefined(Grant.laneOf(0n, { smartSession }))
    assert.isUndefined(Grant.laneOf(Grant.laneNonceKey(1, { smartSession })!))
  })
})
