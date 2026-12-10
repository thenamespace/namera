import { assert, describe, it } from "@effect/vitest"
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { laneOf, nonceKey } from "@namera-ai/sdk/internal/core/agent/nonce"
import {
  encodeEnableSignature,
  encodeUseSignature,
  signaturePermissionId
} from "@namera-ai/sdk/internal/core/grant/enable"
import { contracts } from "@namera-ai/sdk/internal/session/contracts"
import * as Hex from "ox/Hex"

const account: Hex.Hex = "0x9965507d1a55bcc2695c58ba16fb37d819b0a4dc"
const recipient: Hex.Hex = "0x15d34aaf54267db7d7c367839aaf71a00a2c6a65"
const salt = `0x${"11".repeat(32)}` as const

const sessionWith = (policies: ReadonlyArray<Policy.Policy>) =>
  Session.from({ signer: SessionKey.ecdsa(recipient), validUntil: 2_000_000_000, salt, policies })

describe("reading operations back", () => {
  it("finds the lane of a nonce key that routes through Smart Sessions, and no lane otherwise", () => {
    for (const lane of [0, 9, 2 ** 16 - 1]) {
      assert.strictEqual(laneOf(contracts.smartSession, nonceKey(contracts.smartSession, lane)), lane)
      assert.isUndefined(laneOf(contracts.smartSession, nonceKey(account, lane)))
    }
  })

  it("reads the permission id from a USE or ENABLE signature", () => {
    const session = sessionWith([Policy.anyCall({ unsafe: true })])
    const id = Session.getPermissionId(session)
    assert.deepStrictEqual(signaturePermissionId(encodeUseSignature(id, "0x1234")), { mode: "use", permissionId: id })
    const grant = {
      account: `eip155:1:${account}` as const,
      session,
      chains: [{
        chain: "eip155:1" as const,
        contracts,
        nonce: 0n,
        sessionDigest: `0x${"22".repeat(32)}` as Hex.Hex,
        signature: "0x1234" as Hex.Hex
      }]
    }
    assert.deepStrictEqual(signaturePermissionId(encodeEnableSignature(grant, 1, "0x5678")), {
      mode: "enable",
      permissionId: id
    })
    assert.isUndefined(signaturePermissionId("0x02"))
    assert.isUndefined(signaturePermissionId(Hex.concat("0x01", Hex.padLeft("0x", 40))))
  })
})
