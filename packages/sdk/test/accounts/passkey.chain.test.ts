import { afterEach, assert, beforeEach, describe, it } from "@effect/vitest"
import { AccountError, KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { zeroAddress } from "viem"

import { newPasskey } from "../fixtures/passkeys.test-utils.ts"
import { client, devnet, newOwner } from "./accounts.test-utils.ts"

const rejection = (promise: Promise<unknown>) =>
  promise.then(
    () => assert.fail("expected a rejection"),
    (error: unknown) => error
  )

// The EIP-7702 flow stays on this harness until Alto runs under devnet (its dev bundler refuses Kernel 7702
// estimation); the other passkey tests are in test/chain/accounts/passkey.chain.test.ts.
describe("passkey owners", { concurrent: false }, () => {
  devnet.isolate({ beforeEach, afterEach })

  it("are refused where they can't work, and when the passkey set is invalid", async () => {
    const passkey = newPasskey()
    const owner = newOwner()
    const delegated = await KernelAccount.fromEip7702({ client, owner })
    await devnet.fund(delegated.address)
    await devnet.sendUserOperation(delegated, [{ to: zeroAddress }])

    const invalid = [
      rejection(KernelAccount.fromEip7702({ client, owner: passkey as never })),
      rejection(SmartAccount.fromAddress({ client, address: delegated.address, owner: passkey })),
      rejection(KernelAccount.from({ client, owner: { passkeys: [] } })),
      rejection(KernelAccount.from({ client, owner: { passkeys: [passkey, passkey] } })),
      rejection(KernelAccount.from({ client, owner: { passkeys: [passkey], threshold: 2 } })),
      rejection(KernelAccount.from({ client, owner: { passkeys: [passkey], threshold: 0 } })),
      rejection(KernelAccount.from({ client, owner: { passkeys: Array.from({ length: 17 }, () => newPasskey()) } }))
    ]
    for (const error of await Promise.all(invalid)) {
      assert.isTrue(AccountError.isAccountError(error))
      assert.strictEqual((error as AccountError.AccountError).reason._tag, "InvalidOptions")
    }
  })
})
