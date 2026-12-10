import { assert, describe, it } from "@effect/vitest"
import { Policy, Session, SessionError } from "@namera-ai/sdk"

// ERC-7715 permission requests, as the EIP writes them (hex chainId, `to`, an expiry rule) and as MetaMask's Advanced
// Permissions does (numbers, `signer.data.address`, a top-level expiry, bigint amounts).

const sessionAccount = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
const owner = "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc"
const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
const payee = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
const gas = Policy.gas({ maxCost: 10n ** 16n, period: "day" })

const problemsOf = (f: () => unknown) => {
  try {
    f()
  } catch (error) {
    assert.isTrue(SessionError.isSessionError(error), String(error))
    const { reason } = error as SessionError.SessionError
    return reason._tag === "InvalidSession" ? reason.problems.map((problem) => problem.code) : []
  }
  return assert.fail("expected a SessionError")
}

describe("Session.fromErc7715", () => {
  it("reads MetaMask's erc20-token-periodic into a transfer policy and a periodic spend limit", () => {
    const read = Session.fromErc7715({
      chainId: 8453,
      signer: { type: "account", data: { address: sessionAccount.toLowerCase() } },
      expiry: 2_000_000_000,
      permission: {
        type: "erc20-token-periodic",
        isAdjustmentAllowed: true,
        data: {
          tokenAddress: USDC,
          periodAmount: 10_000000n,
          periodDuration: 86400,
          startTime: 1_900_000_000,
          justification: "Pay subscriptions"
        }
      }
    }, { gas })

    assert.strictEqual(read.chainId, 8453)
    assert.strictEqual(read.justification, "Pay subscriptions")
    assert.isTrue(read.isAdjustmentAllowed)
    assert.isUndefined(read.account)
    assert.deepStrictEqual(read.session.signer, { type: "ecdsa", threshold: 1, signers: [sessionAccount] })
    assert.strictEqual(read.session.validAfter, 1_900_000_000)
    assert.strictEqual(read.session.validUntil, 2_000_000_000)
    assert.sameDeepMembers([...read.session.policies], [
      Policy.erc20Transfer({ token: USDC }),
      Policy.spend({ token: USDC, amount: 10_000000n, period: { seconds: 86400 } }),
      gas
    ])
    assert.isTrue(Session.validate(read.session, { account: owner }).ok)
  })

  it("reads the EIP's shape: a hex chainId, `to`, `from` and an expiry rule, hex amounts", () => {
    const read = Session.fromErc7715({
      chainId: "0x2105",
      from: owner,
      to: sessionAccount,
      permission: { type: "native-token-allowance", data: { allowanceAmount: "0x1DCD6500" } },
      rules: [{ type: "expiry", data: { timestamp: 2_000_000_000 } }]
    }, { gas, recipients: [payee], usageKey: `0x${"ab".repeat(32)}` })

    assert.strictEqual(read.chainId, 8453)
    assert.strictEqual(read.account, owner)
    assert.isFalse(read.isAdjustmentAllowed)
    assert.sameDeepMembers([...read.session.policies], [
      Policy.nativeTransfer({ to: [payee] }),
      Policy.value({ amount: 500_000_000n, period: "lifetime", usageKey: `0x${"ab".repeat(32)}` }),
      gas
    ])
  })

  it("refuses streams and approval revocations, which have no Namera policy", () => {
    for (const type of ["native-token-stream", "erc20-token-stream", "token-approval-revocation"]) {
      assert.deepStrictEqual(
        problemsOf(() =>
          Session.fromErc7715({
            chainId: 1,
            to: sessionAccount,
            expiry: 2_000_000_000,
            permission: { type, data: { tokenAddress: USDC, amountPerSecond: 1n } }
          }, { gas })
        ),
        ["UNSUPPORTED_PERMISSION"],
        type
      )
    }
  })

  it("asks for what the request leaves out: recipients of native value, an expiry", () => {
    const native = {
      chainId: 1,
      to: sessionAccount,
      permission: { type: "native-token-periodic", data: { periodAmount: 1n, periodDuration: 3600 } }
    } as const
    assert.deepStrictEqual(problemsOf(() => Session.fromErc7715({ ...native, expiry: 2_000_000_000 }, { gas })), [
      "INVALID_DATA"
    ])
    assert.deepStrictEqual(problemsOf(() => Session.fromErc7715(native, { gas, recipients: [payee] })), [
      "INVALID_DATA"
    ])
    const read = Session.fromErc7715(native, { gas, recipients: [payee], validUntil: 2_000_000_000 })
    assert.strictEqual(read.session.validUntil, 2_000_000_000)
  })

  it("refuses a malformed request", () => {
    const valid = {
      chainId: 1,
      to: sessionAccount,
      expiry: 2_000_000_000,
      permission: { type: "erc20-token-allowance", data: { tokenAddress: USDC, allowanceAmount: 1n } }
    }
    assert.isDefined(Session.fromErc7715(valid, { gas }))
    for (
      const broken of [
        { ...valid, chainId: "eip155:1" },
        { ...valid, to: "0x1234" },
        { ...valid, permission: { ...valid.permission, data: { tokenAddress: "nope", allowanceAmount: 1n } } },
        { ...valid, permission: { ...valid.permission, data: { tokenAddress: USDC, allowanceAmount: -1 } } }
      ]
    ) {
      assert.deepStrictEqual(problemsOf(() => Session.fromErc7715(broken, { gas })), ["INVALID_DATA"])
    }
  })
})
