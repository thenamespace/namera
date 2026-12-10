import { assert } from "@effect/vitest"
import { KernelAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { zeroAddress } from "viem"

import { chainOf, fund, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"
import { verifies } from "./accounts.test-utils.ts"

DevnetTest.layer(Namera)("a JSON-RPC wallet owner", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("deploys and runs a Kernel account, and signs ERC-1271 messages and typed data", () =>
      Effect.gen(function*() {
        const { accounts, client } = yield* chainOf()
        // anvil signs `personal_sign` and `eth_signTypedData_v4` for its unlocked dev accounts, as a browser wallet
        // would through the client.
        const owner = { type: "json-rpc", address: accounts[3]!.address } as const
        const account = yield* KernelAccount.from({ client, owner })
        yield* fund(account.address)

        assert.isTrue((yield* send(account, [{ to: zeroAddress, value: 1n }])).success)
        assert.isTrue(yield* verifies(account))
      }))
  })
})
