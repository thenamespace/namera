import { assert, describe, it } from "@effect/vitest"
import * as Kernel from "@namera-ai/sdk/internal/core/account/kernel"
import * as SessionHook from "@namera-ai/sdk/internal/core/account/sessionHook"
import * as AbiFunction from "ox/AbiFunction"
import * as AbiParameters from "ox/AbiParameters"
import * as Hex from "ox/Hex"

describe("account encodings", () => {
  it("installs Smart Sessions on Kernel with SessionHook bound to it", () => {
    const sessions = {
      smartSession: "0x5555555555555555555555555555555555555555",
      sessionHook: "0x4444444444444444444444444444444444444444"
    } as const
    // SessionHook's install data: `abi.encode(address smartSession)`.
    const hookData = AbiParameters.encode(AbiParameters.from(["address"]), [sessions.smartSession])
    assert.strictEqual(SessionHook.installData(sessions.smartSession), hookData)

    // Smart Sessions' validation bound to SessionHook, flag 0xff, `execute` granted.
    const installModule = AbiFunction.from("function installModule(uint256, address, bytes)")
    const [type, module, initData] = AbiFunction.decodeData(installModule, Kernel.installSessionsData(sessions))
    assert.strictEqual(type, BigInt(1))
    assert.strictEqual(module.toLowerCase(), sessions.smartSession)
    assert.strictEqual(Hex.slice(initData, 0, 20), sessions.sessionHook)
    const [validatorData, kernelHookData, selectorData] = AbiParameters.decode(
      AbiParameters.from(["bytes", "bytes", "bytes"]),
      Hex.slice(initData, 20)
    )
    assert.strictEqual(validatorData, "0x")
    assert.strictEqual(kernelHookData, Hex.concat("0xff", hookData))
    assert.strictEqual(selectorData, "0xe9ae5c53")
  })
})
