import { assert } from "@effect/vitest"
import { Bundler, BundlerError, NameraError } from "@namera-ai/sdk"
import { KernelAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { zeroAddress } from "viem"
import { createBundlerClient } from "viem/account-abstraction"

import { chainOf, deployedAccount, newOwner } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

DevnetTest.layer(Namera)("Bundler.from", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("sends through any bundler with the node's fees", () =>
      Effect.gen(function*() {
        const chain = yield* chainOf()
        const account = yield* deployedAccount()
        const bundler = createBundlerClient({
          account,
          client: chain.client,
          pollingInterval: 50,
          ...Bundler.from({ url: chain.aa.bundler!.url })
        })

        const receipt = yield* Effect.promise(async () =>
          bundler.waitForUserOperationReceipt({
            hash: await bundler.sendUserOperation({ calls: [{ to: zeroAddress }] })
          })
        )

        assert.isTrue(receipt.success)
      }))

    it.effect("decodes the bundler's refusal of an account that can't pay", () =>
      Effect.gen(function*() {
        const chain = yield* chainOf()
        const account = yield* KernelAccount.from({ client: chain.client, owner: newOwner(), sessions: false })
        const bundler = createBundlerClient({
          account,
          client: chain.client,
          ...Bundler.from({ url: chain.aa.bundler!.url })
        })

        const failure = yield* Effect.flip(
          Effect.tryPromise({
            try: () => bundler.sendUserOperation({ calls: [{ to: zeroAddress }] }),
            catch: (cause) => cause
          })
        )
        const error = NameraError.decode(failure)

        assert.isTrue(BundlerError.isBundlerError(error))
        assert.deepInclude((error as BundlerError.BundlerError).reason, { _tag: "Rejected", aa: "AA21" })
      }))
  })
})
