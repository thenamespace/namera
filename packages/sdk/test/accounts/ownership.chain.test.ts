import { afterEach, assert, beforeEach, describe, it } from "@effect/vitest"
import { AccountError, KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { zeroAddress } from "viem"

import { client, devnet, newOwner } from "./accounts.test-utils.ts"

// The EIP-7702 flow stays on this harness until Alto runs under devnet (its dev bundler refuses Kernel 7702
// estimation); the other ownership tests are in test/chain/accounts/ownership.chain.test.ts.
describe("owners of a Kernel account", { concurrent: false }, () => {
  devnet.isolate({ beforeEach, afterEach })

  it("reads an EIP-7702 account's own key as its owner, and refuses to replace it", async () => {
    const owner = newOwner()
    const account = await KernelAccount.fromEip7702({ client, owner })
    await devnet.fund(owner.address)
    await devnet.sendUserOperation(account, [{ to: zeroAddress }])

    assert.deepStrictEqual(await SmartAccount.getOwners(client, { address: owner.address }), [
      { type: "key", validator: owner.address, owners: [owner.address], threshold: 1 }
    ])
    const error = await SmartAccount.replaceOwnerCalls(account, { owner, with: newOwner() }).then(
      () => assert.fail("expected a rejection"),
      (cause: unknown) => cause
    )
    assert.isTrue(AccountError.isAccountError(error), String(error))
    assert.strictEqual((error as AccountError.AccountError).reason._tag, "OperationNotSupported")
  })
})
