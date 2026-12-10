import { assert } from "@effect/vitest"
import { SmartAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"

import { chainOf, deployedAccount, newOwner, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"
import { runsTaggedOperations } from "./sessionHook.test-utils.ts"

DevnetTest.layer(Namera)("SessionHook on a Kernel account", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("runs tagged session operations under ERC-7562, and refuses untagged ones", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* deployedAccount({ deploy: false })
        yield* send(account, [{ to: newOwner().address, value: 1n }])
        assert.isTrue(yield* SmartAccount.isSessionsInstalled(client, { address: account.address }))

        yield* runsTaggedOperations(account)
      }))
  })
})
