import { assert, describe, it } from "@effect/vitest"
import { decodeCalls, encodeCalls, statedTime } from "@namera-ai/sdk/internal/core/agent/calls"
import * as Hex from "ox/Hex"

const account: Hex.Hex = "0x9965507d1a55bcc2695c58ba16fb37d819b0a4dc"
const token: Hex.Hex = "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913"
const recipient: Hex.Hex = "0x15d34aaf54267db7d7c367839aaf71a00a2c6a65"
const transfer = { to: token, data: "0xa9059cbb0000" as Hex.Hex }

describe("session operation calldata", () => {
  const calls = [transfer, { to: recipient, value: BigInt(5) }]

  it("reads a stated time below 2^47 only, as EntryPoint v0.9 reads bit 47 as a block number", () => {
    const latest = BigInt(2) ** BigInt(47) - BigInt(1)
    assert.strictEqual(statedTime(encodeCalls({ calls, time: latest })), latest)
    assert.isUndefined(statedTime(encodeCalls({ calls, time: latest + BigInt(1) })))
  })

  it("reads another function as one call to the account, and refuses other execution modes", () => {
    assert.deepStrictEqual(decodeCalls("0x12345678", account), [{ to: account, value: BigInt(0), data: "0x12345678" }])
    const tryMode = Hex.concat("0xe9ae5c53", "0x00ff", Hex.slice(encodeCalls({ calls: [transfer] }), 10))
    assert.isUndefined(decodeCalls(tryMode, account))
  })
})
