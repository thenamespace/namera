import { afterEach, assert, beforeEach, describe, it } from "@effect/vitest"
import { Grant, Policy, type PolicyViolationError, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther } from "viem"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"

import { client, devnet } from "./accounts/accounts.test-utils.ts"
import { deployedAccount, refusal } from "./session.test-utils.ts"

// Arc's USDC is one balance through its native currency (18 decimals) and its ERC-20 at 0x3600… (6 decimals). A spend
// limit on that address counts native value too, as SpendPolicy does on chain: the devnet holds the same bytecode, and
// the alias follows the token's address, not the chain.

const ARC_USDC = "0x3600000000000000000000000000000000000000" as const
const recipient = privateKeyToAccount(generatePrivateKey()).address

describe("a spend limit on Arc's USDC", { concurrent: false }, () => {
  devnet.isolate({ beforeEach, afterEach })

  it("counts native value, rounded up to the ERC-20's 6 decimals, before signing and on chain", async () => {
    const sessionKey = privateKeyToAccount(generatePrivateKey())
    const account = await deployedAccount()
    const session = Session.from({
      signer: SessionKey.ecdsa(sessionKey.address),
      validUntil: Session.now() + 86_400,
      policies: [
        Policy.nativeTransfer({ to: recipient }),
        Policy.spend({ token: ARC_USDC, amount: 1_000n, period: "day" }),
        Policy.gas({ maxCost: 10n ** 18n, period: "day" })
      ]
    })
    const grant = await Grant.create({ account, session })
    const send = async (value: bigint, check = true) => {
      const agent = await Grant.toAccount(client, { grant, signer: sessionKey, check })
      const bundler = devnet.bundlerClient(agent)
      const hash = await bundler.sendUserOperation({ calls: [{ to: recipient, value }] })
      await devnet.sendBundleNow()
      return bundler.waitForUserOperationReceipt({ hash })
    }

    assert.isTrue((await send(parseEther("0.0006"))).success)
    const { limits } = await Grant.getStatus(client, { grant })
    assert.strictEqual(limits.find((limit) => limit.kind === "spend")!.used, 600n)

    const refused = await send(parseEther("0.0004") + 1n).then(
      () => assert.fail("expected the spend limit to refuse"),
      (error: unknown) => error as PolicyViolationError.PolicyViolationError
    )
    assert.strictEqual(refused.reason._tag, "SpendLimitExceeded")
    assert.match(await refusal(send(parseEther("0.0004") + 1n, false)), /AA2|validateUserOp/)
    assert.isTrue((await send(parseEther("0.0004"))).success)
  })
})
