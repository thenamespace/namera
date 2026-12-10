import { afterEach, assert, beforeEach, describe, it } from "@effect/vitest"
import { SmartSession } from "@namera-ai/contracts"
import { Grant, Policy, Session, SessionKey } from "@namera-ai/sdk"
import { encodeFunctionData, parseAbi } from "viem"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"

import { client, devnet } from "./accounts/accounts.test-utils.ts"
import { deployedAccount } from "./session.test-utils.ts"

// Stays on the old harness: devnet 0.0.1's dev bundler estimates AA20 for Kernel EIP-7702 accounts.

const sessionKey = privateKeyToAccount(generatePrivateKey())
const token = privateKeyToAccount(generatePrivateKey()).address
const recipient = privateKeyToAccount(generatePrivateKey()).address
const transfer = {
  to: token,
  data: encodeFunctionData({
    abi: parseAbi(["function transfer(address to, uint256 amount)"]),
    functionName: "transfer",
    args: [recipient, 10n]
  })
}

describe("a grant on a Kernel account", { concurrent: false }, () => {
  devnet.isolate({ beforeEach, afterEach })

  // An EIP-7702 account checks the owner's raw EIP-712 signature against its own address, not through a validator.
  it("is signed by an EIP-7702 account's own key, and enabled by the agent's first operation", async () => {
    const account = await deployedAccount({ eip7702: true })
    const session = Session.from({
      signer: SessionKey.ecdsa(sessionKey.address),
      validUntil: Session.now() + 30 * 86400,
      policies: [
        Policy.erc20Transfer({ token, to: [recipient], amount: { lte: 100n } }),
        Policy.gas({ maxCost: 10n ** 18n, period: "lifetime" })
      ]
    })
    const grant = await Grant.create({ account, session })
    await Grant.verify(client, grant)

    const agent = await Grant.toAccount(client, { grant, signer: sessionKey })
    assert.isTrue((await devnet.sendUserOperation(agent, [transfer])).success)
    assert.isTrue(
      await client.readContract({
        ...SmartSession.v1,
        functionName: "isPermissionEnabled",
        args: [Session.getPermissionId(session), account.address]
      })
    )
  })
})
