import { assert } from "@effect/vitest"
import { External, SmartSession } from "@namera-ai/contracts"
import { KernelAccount, SmartAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { toKernelSmartAccount } from "permissionless/accounts"
import { pad, zeroAddress } from "viem"
import { entryPoint07Address } from "viem/account-abstraction"

import { bundlerClient, chainOf, fund, newOwner, reasonOf, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

DevnetTest.layer(Namera)("SmartAccount", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("detects an account another SDK deployed and connects to it", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const owner = newOwner()
        const deployedElsewhere = yield* Effect.promise(() =>
          toKernelSmartAccount({
            client,
            owners: [owner],
            version: "0.3.3",
            index: 9n,
            entryPoint: { address: entryPoint07Address, version: "0.7" }
          })
        )
        yield* fund(deployedElsewhere.address)
        yield* send(deployedElsewhere, [{ to: zeroAddress }])

        assert.deepStrictEqual(yield* SmartAccount.detect(client, { address: deployedElsewhere.address }), {
          type: "kernel",
          version: "3.3",
          eip7702: false,
          implementation: External.kernel["3.3"].implementation.toLowerCase() as `0x${string}`,
          sessionsInstalled: false
        })

        const account = yield* SmartAccount.fromAddress({ client, address: deployedElsewhere.address, owner })
        assert.strictEqual(account.namera.type, "kernel")
        assert.isTrue((yield* send(account, [{ to: zeroAddress, value: 1n }])).success)
      }))

    it.effect("rejects an account whose implementation isn't Kernel 3.3, naming the implementation", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        // An ERC-1967 proxy to another implementation (any contract will do).
        const address = newOwner().address
        const implementationSlot = "0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc"
        yield* Effect.promise(async () => {
          await client.setCode({ address, bytecode: "0x00" })
          await client.setStorageAt({ address, index: implementationSlot, value: pad(SmartSession.v1.address) })
        })

        assert.deepStrictEqual(yield* SmartAccount.detect(client, { address }), {
          type: "unsupported",
          implementation: SmartSession.v1.address.toLowerCase() as `0x${string}`
        })
        assert.strictEqual(
          yield* reasonOf(SmartAccount.fromAddress({ client, address, owner: newOwner() })),
          "NotSupported"
        )
      }))

    it.effect("installs Smart Sessions through the bundler client, waiting for the receipt", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* KernelAccount.from({ client, owner: newOwner(), sessions: false })
        yield* fund(account.address)
        yield* send(account, [{ to: zeroAddress }])

        const receipt = yield* SmartAccount.installSessionsSync(yield* bundlerClient(account))

        assert.strictEqual(receipt.status, "success")
        assert.isTrue(yield* SmartAccount.isSessionsInstalled(client, { address: account.address }))
      }))
  })
})
