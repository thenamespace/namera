import { afterEach, assert, beforeEach, describe, it } from "@effect/vitest"
import { External } from "@namera-ai/contracts"
import { KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { parseEther, zeroAddress } from "viem"

import { client, devnet, newOwner } from "./accounts.test-utils.ts"

const kernel = External.kernel["3.3"]
const typedData = {
  domain: { name: "Example", version: "1", chainId: devnet.chain.id, verifyingContract: zeroAddress },
  types: { Mail: [{ name: "contents", type: "string" }] },
  primaryType: "Mail",
  message: { contents: "hello" }
} as const

// The EIP-7702 flow stays on this harness until Alto runs under devnet (its dev bundler refuses Kernel 7702
// estimation); the other KernelAccount tests are in test/chain/KernelAccount.chain.test.ts.
describe("KernelAccount", { concurrent: false }, () => {
  devnet.isolate({ beforeEach, afterEach })

  it("delegates the owner's address through EIP-7702 in the first operation, with Smart Sessions", async () => {
    const owner = newOwner()
    const account = await KernelAccount.fromEip7702({ client, owner })
    await devnet.fund(owner.address)
    assert.strictEqual(account.address, owner.address)

    assert.isTrue((await devnet.sendUserOperation(account, [{ to: zeroAddress, value: 1n }])).success)
    assert.strictEqual(
      await client.getCode({ address: owner.address }),
      `0xef0100${kernel.implementation.slice(2).toLowerCase()}`
    )
    assert.isTrue(await SmartAccount.isSessionsInstalled(client, { address: owner.address }))

    const recipient = newOwner().address
    assert.isTrue(
      (await devnet.sendUserOperation(account, [{ to: recipient, value: parseEther("0.1") }, {
        to: recipient,
        value: 1n
      }])).success
    )
    assert.isTrue(
      await client.verifyTypedData({
        address: account.address,
        ...typedData,
        signature: await account.signTypedData(typedData)
      })
    )
  })
})
