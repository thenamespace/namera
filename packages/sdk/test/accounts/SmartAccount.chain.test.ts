import { afterEach, assert, beforeEach, describe, it } from "@effect/vitest"
import { KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { zeroAddress } from "viem"

import { client, devnet, newOwner } from "./accounts.test-utils.ts"

// The EIP-7702 flow stays on this harness until Alto runs under devnet (its dev bundler refuses Kernel 7702
// estimation); the other SmartAccount tests are in test/chain/accounts/SmartAccount.chain.test.ts.
describe("SmartAccount", { concurrent: false }, () => {
  devnet.isolate({ beforeEach, afterEach })

  it("detects EIP-7702 delegations and reports undeployed addresses", async () => {
    const owner = newOwner()
    const account = await KernelAccount.fromEip7702({ client, owner })
    await devnet.fund(owner.address)
    await devnet.sendUserOperation(account, [{ to: zeroAddress }])

    const detected = await SmartAccount.detect(client, { address: owner.address })
    assert.deepInclude(detected, { type: "kernel", version: "3.3", eip7702: true, sessionsInstalled: true })
    assert.deepStrictEqual(await SmartAccount.detect(client, { address: newOwner().address }), { type: "undeployed" })
  })
})
