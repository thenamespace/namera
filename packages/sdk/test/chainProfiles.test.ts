import { assert, describe, it } from "@effect/vitest"
import { Compat, Paymaster, Policy, Session, SessionKey } from "@namera-ai/sdk"
import { capPriorityFee } from "@namera-ai/sdk/infra/internal/bundler"
import { fixedGasOf } from "@namera-ai/sdk/internal/core/chain/profile"
import { compile } from "@namera-ai/sdk/internal/core/session/compile"
import { contracts } from "@namera-ai/sdk/internal/session/contracts"

// Chains whose native currency isn't plain ETH-like value: Arc (native USDC, one balance with its ERC-20) and Tempo
// (no native currency, operations at zero fees that the bundler pays).

const ARC = 5042
const TEMPO = 4217
const BASE = 8453
const ARC_USDC = "0x3600000000000000000000000000000000000000"
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
const NOW = 1_800_000_000
const gwei = (value: number) => BigInt(value) * 10n ** 9n

const build = (policies: Session.from.Options["policies"]) =>
  Session.from({
    signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
    validUntil: NOW + 86400,
    policies,
    salt: `0x${"11".repeat(32)}`
  })
const gas = Policy.gas({ maxCost: 10n ** 16n, period: "day" })
const codes = (problems: ReadonlyArray<{ readonly code: string }>) => problems.map((problem) => problem.code)

describe("chain profiles", () => {
  describe("Session.validate", () => {
    const value = Policy.value({ amount: 10n ** 18n, period: "day" })
    const send = Policy.nativeTransfer({ to: [merchant] })

    it("refuses Policy.value on Arc, where USDC's spend limit counts native sends", () => {
      const result = Session.validate(build([send, value, gas]), { now: NOW, chainId: ARC })
      assert.deepStrictEqual(codes(result.problems), ["NATIVE_IS_TOKEN"])
      assert.include(result.problems[0]!.message, ARC_USDC)
    })

    it("warns when native USDC sends on Arc have no USDC spend limit", () => {
      const unlimited = Session.validate(build([send, gas]), { now: NOW, chainId: ARC })
      assert.isTrue(unlimited.ok)
      assert.include(codes(unlimited.warnings), "UNRESTRICTED_AMOUNT_ARG")
      const limited = Session.validate(
        build([send, Policy.spend({ token: ARC_USDC, amount: 5_000000n, period: "day" }), gas]),
        { now: NOW, chainId: ARC }
      )
      assert.isTrue(limited.ok)
      assert.notInclude(codes(limited.warnings), "UNRESTRICTED_AMOUNT_ARG")
    })

    it("refuses native value on Tempo and asks no gas limit there", () => {
      const result = Session.validate(build([send, value]), { now: NOW, chainId: TEMPO })
      assert.deepStrictEqual(codes(result.problems), ["NATIVE_VALUE_UNSUPPORTED", "NATIVE_VALUE_UNSUPPORTED"])
      const transfer = Policy.erc20Transfer({ token: merchant, memo: true })
      assert.isTrue(Session.validate(build([transfer]), { now: NOW, chainId: TEMPO }).ok)
    })

    it("keeps the rules of other chains", () => {
      assert.isTrue(Session.validate(build([send, value, gas]), { now: NOW, chainId: BASE }).ok)
      assert.deepStrictEqual(
        codes(Session.validate(build([send]), { now: NOW, chainId: BASE }).problems),
        ["GAS_LIMIT_REQUIRED"]
      )
    })
  })

  it("Session.describe names the chain's native currency", () => {
    const session = build([Policy.value({ amount: 2n * 10n ** 18n, period: "day" }), gas])
    assert.include(Session.describe(session, { chainId: ARC })[2]!, "2 USDC per day")
    assert.include(Session.describe(session, { chainId: 137 })[2]!, "2 POL per day")
    assert.include(Session.describe(session)[2]!, "2 native per day")
  })

  it("Policy.erc20Transfer with memo also allows TIP-20 transferWithMemo, under the same conditions", () => {
    const token = "0x20C0000000000000000000000000000000000000"
    const plain = compile(build([Policy.erc20Transfer({ token, to: [merchant] })]), contracts)
    const memo = compile(build([Policy.erc20Transfer({ token, to: [merchant], memo: true })]), contracts)
    assert.deepStrictEqual(plain.actions.map((action) => action.actionTargetSelector), ["0xa9059cbb"])
    assert.sameMembers(memo.actions.map((action) => action.actionTargetSelector), ["0xa9059cbb", "0x95777d59"])
    assert.deepStrictEqual(memo.actions[1]!.actionPolicies, memo.actions[0]!.actionPolicies)
  })

  it("caps Arc's priority fee, keeping the vendor's base fee headroom", () => {
    const fast = { maxFeePerGas: gwei(365), maxPriorityFeePerGas: gwei(325) }
    assert.deepStrictEqual(capPriorityFee(fast, gwei(2)), { maxFeePerGas: gwei(42), maxPriorityFeePerGas: gwei(2) })
    const calm = { maxFeePerGas: gwei(41), maxPriorityFeePerGas: gwei(1) }
    assert.strictEqual(capPriorityFee(calm, gwei(2)), calm)
    assert.strictEqual(capPriorityFee(fast, undefined), fast)
  })

  it("sets Tempo's gas limits, keeping the caller's", () => {
    assert.isUndefined(fixedGasOf(BASE, {}))
    assert.deepStrictEqual(fixedGasOf(TEMPO, { callGasLimit: 1n }), {
      verificationGasLimit: 14_000_000n,
      callGasLimit: 1n,
      preVerificationGas: 500_000n
    })
  })

  it("Compat refuses a paymaster on Tempo", () => {
    const messages = (chainId: number) =>
      Compat.check({ bundler: "pimlico", paymaster: Paymaster.pimlico({ apiKey: "k" }), chainId }).problems
        .map((problem) => problem.message).join(" ")
    assert.include(messages(TEMPO), "no native currency")
    assert.notInclude(messages(BASE), "no native currency")
  })
})
