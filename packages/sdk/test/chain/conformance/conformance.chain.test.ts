import { assert } from "@effect/vitest"
import { SmartAccount } from "@namera-ai/sdk"
import { KernelAccount } from "@namera-ai/sdk/effect"
import { Devnet } from "devnet/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { http, zeroAddress } from "viem"
import { createBundlerClient } from "viem/account-abstraction"

import {
  assertSameFailure,
  assertSameValue,
  type Conformance,
  offline,
  rejection,
  table
} from "../../fixtures/conformance.fixture.ts"
import { chainOf, fund, newOwner, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

// The conformance calls that read the chain; the rest run in test/unit/conformance.
const rows = Object.entries(table(offline)).flatMap(([name, row]) => row.kind === "sync" ? [] : [{ name, row }])
const rowOn = Effect.fnUntraced(function*(name: string) {
  const { client } = yield* Devnet.chain(Namera, "first")
  return table(client)[name] as Extract<Conformance, { readonly kind: "async" }>
})

DevnetTest.layer(Namera)("the Promise and Effect APIs", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    for (const { name, row } of rows) {
      if (row.failure.onChain === true) {
        it.effect(`agree on ${name}: the same failure, and an abort before the call rejects with its reason`, () =>
          Effect.gen(function*() {
            const { failure } = yield* rowOn(name)
            yield* Effect.promise(() => assertSameFailure(failure))
          }))
      }
      if (row.success?.onChain === true) {
        it.effect(`agree on ${name}: the same value`, () =>
          Effect.gen(function*() {
            const { success } = yield* rowOn(name)
            yield* Effect.promise(() => assertSameValue(success!))
          }))
      }
    }

    it.effect("reject with the signal's reason when aborted mid-flight", () =>
      Effect.gen(function*() {
        const chain = yield* chainOf()
        const account = yield* KernelAccount.from({ client: chain.client, owner: newOwner(), sessions: false })
        yield* fund(account.address)
        yield* send(account, [{ to: zeroAddress }])

        // The operation is sent, and the test aborts at its first receipt request.
        const controller = new AbortController()
        const bundler = createBundlerClient({
          account,
          client: chain.client,
          pollingInterval: 50,
          transport: http(chain.aa.bundler!.url, {
            onFetchRequest: async (request) => {
              if ((await request.clone().text()).includes("eth_getUserOperationReceipt")) {
                controller.abort(new Error("cancelled"))
              }
            }
          })
        })

        const reason = yield* Effect.promise(() =>
          rejection(SmartAccount.installSessionsSync(bundler, { signal: controller.signal }))
        )
        assert.strictEqual(reason, controller.signal.reason)
      }))
  })
})
