import { assert } from "@effect/vitest"
import { Grant, type KernelAccount, Policy } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { type Hex, keccak256, stringToHex } from "viem"
import type { PrivateKeyAccount } from "viem/accounts"

import { chainOf, deployedAccount, refusal, send } from "../chain.test-utils.ts"
import Namera, { chainTime } from "../devnet.ts"
import { grantFor, newAddress, violationOf } from "./grants.test-utils.ts"

// Usage keys under full ERC-7562 validation, so every keyed counter is associated storage: a renewed agent's session
// (a new key, the same usage key) shares the account's daily count, gas and value with the session it replaces.

const recipient = newAddress()
const agentKey = keccak256(stringToHex("agent 1"))

const grantOn = (account: KernelAccount.KernelAccount, usageKey?: Hex) =>
  grantFor([
    Policy.nativeTransfer({ to: recipient }),
    Policy.rateLimit({ count: 2, period: "day", usageKey }),
    Policy.gas({ maxCost: 10n ** 18n, period: "day", usageKey })
  ], { account })

const pay = Effect.fnUntraced(function*(
  enabled: { readonly grant: Grant.Grant; readonly sessionKey: PrivateKeyAccount },
  options: { readonly check?: boolean } = {}
) {
  const { client } = yield* chainOf()
  const agent = yield* Grant.toAccount(client, {
    grant: enabled.grant,
    signer: enabled.sessionKey,
    check: options.check ?? true
  })
  return yield* send(agent, [{ to: recipient, value: 1n }])
})

const used = Effect.fnUntraced(function*(grant: Grant.Grant) {
  const { client } = yield* chainOf()
  const { limits } = yield* Grant.getStatus(client, { grant })
  const of = (kind: string) => limits.find((limit) => limit.kind === kind)!
  return { count: of("rateLimit").used, gas: of("gas").used, usageKey: of("rateLimit").usageKey }
})

/** The agent's first session, with one of its two operations for the day sent. */
const firstSession = Effect.gen(function*() {
  const account = yield* deployedAccount()
  const first = yield* grantOn(account, agentKey)
  assert.isTrue((yield* pay(first)).success)
  return { account, first }
})

DevnetTest.layer(Namera)("usage keys", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect.skipIf(!chainTime)(
      "share a day's count and gas between sessions with the same key",
      () =>
        Effect.gen(function*() {
          const { account, first } = yield* firstSession
          const renewed = yield* grantOn(account, agentKey)
          const before = yield* used(first.grant)

          // Before its session is enabled, the renewal already sees the shared usage.
          assert.deepStrictEqual(yield* used(renewed.grant), before)
          assert.strictEqual(before.count, 1n)
          assert.isTrue(before.gas > 0n)
          assert.strictEqual(before.usageKey, agentKey)

          assert.isTrue((yield* pay(renewed)).success)
          assert.strictEqual((yield* used(first.grant)).count, 2n)
          assert.strictEqual((yield* violationOf(pay(first)))._tag, "RateLimited")
          // Unchecked, the contract refuses it in validation, under the bundler's tracing.
          assert.include(yield* refusal(pay(first, { check: false })), "AA23")
        })
    )

    it.effect.skipIf(!chainTime)("count apart under another key or none", () =>
      Effect.gen(function*() {
        const { account, first } = yield* firstSession
        const otherKey = keccak256(stringToHex("agent 2"))
        const other = yield* grantOn(account, otherKey)
        const unkeyed = yield* grantOn(account)

        assert.deepStrictEqual(yield* used(other.grant), { count: 0n, gas: 0n, usageKey: otherKey })
        assert.deepStrictEqual(yield* used(unkeyed.grant), { count: 0n, gas: 0n, usageKey: undefined })
        assert.isTrue((yield* pay(other)).success)
        assert.strictEqual((yield* used(first.grant)).count, 1n)
      }))

    it.effect.skipIf(!chainTime)(
      "share a day's native value between a session and its renewal",
      () =>
        Effect.gen(function*() {
          const { client } = yield* chainOf()
          const account = yield* deployedAccount()
          const valueGrant = grantFor([
            Policy.nativeTransfer({ to: recipient }),
            Policy.value({ amount: 1n, period: "day", usageKey: agentKey }),
            Policy.gas({ maxCost: 10n ** 18n, period: "day" })
          ], { account })
          const first = yield* valueGrant
          assert.isTrue((yield* pay(first)).success)

          const renewed = yield* valueGrant
          const { limits } = yield* Grant.getStatus(client, { grant: renewed.grant })
          assert.deepInclude(limits.find((limit) => limit.kind === "value"), { used: 1n, usageKey: agentKey })
          assert.strictEqual((yield* violationOf(pay(renewed)))._tag, "ValueLimitExceeded")
        })
    )
  })
})
