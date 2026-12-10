import { assert } from "@effect/vitest"
import { Grant, GrantError, type KernelAccount, Policy, Session, SessionKey } from "@namera-ai/sdk/effect"
import { ChainClock } from "devnet/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect, Queue } from "effect"
import type { Hex } from "viem"
import type { PrivateKeyAccount } from "viem/accounts"

import {
  bundlerClient,
  chainOf,
  deployedAccount,
  gasLimit,
  newOwner,
  reasonOf,
  refusal,
  send
} from "../chain.test-utils.ts"
import Namera, { chainTime } from "../devnet.ts"
import { grantFor, newAddress, sessionWith, transfer as transferOf, violationOf } from "./grants.test-utils.ts"

// A grant after it was made: the owner revokes and updates it with owner operations, and its status, limits and
// history are read without a key.

const token = newAddress()
const recipient = newAddress()
const payee = newAddress()
const transfer = (amount: bigint) => transferOf(token, recipient, amount)
const pay = (value: bigint) => ({ to: payee, value, data: "0x" as Hex })

const transfers = Policy.erc20Transfer({ token, to: [recipient], amount: { lte: 100n } })
const payments = Policy.nativeTransfer({ to: [payee], value: { lte: 1000n } })

const agentOf = Effect.fnUntraced(
  function*(grant: Grant.Grant, signer: PrivateKeyAccount, options: { readonly check?: boolean } = {}) {
    const { client } = yield* chainOf()
    return yield* Grant.toAccount(client, { grant, signer, check: options.check ?? true })
  }
)

/** A grant whose policies are `policies` and a gas limit, and the owner's bundler client. */
const setUp = Effect.fnUntraced(function*(policies: ReadonlyArray<Policy.Policy>) {
  const granted = yield* grantFor([...policies, gasLimit])
  return { ...granted, owner: yield* bundlerClient(granted.account) }
})

const usageKey = `0x${"5e".repeat(32)}` as const
const sharedLimits = [
  Policy.spend({ token, amount: 100n, period: "day", usageKey }),
  Policy.gas({ maxCost: 10n ** 18n, period: "day", usageKey })
]

/** A grant whose limits all share `usageKey`, so it can be renewed without resetting them. */
const sharedGrant = Effect.fnUntraced(function*(account?: KernelAccount.KernelAccount) {
  const granted = yield* grantFor([transfers, ...sharedLimits], { account, validUntil: 1_900_000_000 })
  return { ...granted, owner: yield* bundlerClient(granted.account) }
})

DevnetTest.layer(Namera)("Grant lifecycle", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("is revoked once used: its agent is refused, and revoking again sends nothing", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, owner, sessionKey } = yield* setUp([transfers])
        assert.isTrue((yield* send(yield* agentOf(grant, sessionKey), [transfer(1n)])).success)

        assert.strictEqual((yield* Grant.revokeSync(owner, { grant }))?.status, "success")
        assert.strictEqual((yield* Grant.getStatus(client, { grant })).state, "revoked")
        assert.strictEqual(
          (yield* violationOf(send(yield* agentOf(grant, sessionKey), [transfer(1n)])))._tag,
          "SessionRevoked"
        )
        assert.match(
          yield* refusal(send(yield* agentOf(grant, sessionKey, { check: false }), [transfer(1n)])),
          /AA2|validateUserOp/
        )
        assert.isUndefined(yield* Grant.revoke(owner, { grant }))
      }))

    it.effect("is revoked unused: its first operation can't enable the session", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, owner, sessionKey } = yield* setUp([transfers])
        assert.strictEqual((yield* Grant.getStatus(client, { grant })).state, "pending-enable")

        assert.strictEqual((yield* Grant.revokeSync(owner, { grant }))?.status, "success")
        assert.strictEqual((yield* Grant.getStatus(client, { grant })).state, "revoked")
        assert.strictEqual(
          (yield* violationOf(send(yield* agentOf(grant, sessionKey), [transfer(1n)])))._tag,
          "SessionRevoked"
        )
        assert.match(
          yield* refusal(send(yield* agentOf(grant, sessionKey, { check: false }), [transfer(1n)])),
          /AA2|validateUserOp/
        )
      }))

    it.effect.skipIf(!chainTime)(
      "is updated in place: a removed call, a stricter limit and a wider condition take effect",
      () =>
        Effect.gen(function*() {
          const { client } = yield* chainOf()
          const { grant, owner, sessionKey } = yield* setUp([transfers, payments])
          assert.isTrue((yield* send(yield* agentOf(grant, sessionKey), [transfer(1n)])).success)

          const { grant: updated } = yield* Grant.updateSync(owner, {
            grant,
            remove: [transfers, payments],
            add: [
              Policy.erc20Transfer({ token, to: [recipient], amount: { lte: 1000n } }),
              Policy.spend({ token, amount: 600n, period: "day" })
            ]
          })
          assert.strictEqual(updated.id, grant.id)
          // Still a grant: it parses and verifies (installed, so checked as enabled).
          assert.deepStrictEqual(yield* Grant.parse(Grant.serialize(updated)), updated)
          yield* Grant.verify(client, updated)

          const agent = yield* agentOf(updated, sessionKey)
          assert.strictEqual((yield* violationOf(send(agent, [pay(1n)])))._tag, "CallNotAllowed")
          assert.strictEqual((yield* violationOf(send(agent, [transfer(601n)])))._tag, "SpendLimitExceeded")
          assert.isTrue((yield* send(agent, [transfer(500n)])).success)
        })
    )

    it.effect("updates an unused grant, so the old grant can't enable the old policies", () =>
      Effect.gen(function*() {
        const { grant, owner, sessionKey } = yield* setUp([transfers, payments])
        const { grant: updated } = yield* Grant.updateSync(owner, { grant, remove: [payments] })

        // The old grant's enable signature is spent; the updated grant's agent uses the session as updated.
        assert.match(
          yield* refusal(send(yield* agentOf(grant, sessionKey, { check: false }), [pay(1n)])),
          /AA2|validateUserOp/
        )
        assert.strictEqual(
          (yield* violationOf(send(yield* agentOf(updated, sessionKey), [pay(1n)])))._tag,
          "CallNotAllowed"
        )
        assert.isTrue((yield* send(yield* agentOf(updated, sessionKey), [transfer(1n)])).success)
      }))

    it.effect("refuses to remove a policy the session doesn't have, or to make an invalid session", () =>
      Effect.gen(function*() {
        const { grant, owner } = yield* setUp([transfers])

        assert.strictEqual(yield* reasonOf(Grant.update(owner, { grant, remove: [payments] })), "PolicyNotFound")
        const missing = yield* Effect.flip(Grant.updateCalls(grant, { remove: [payments] }))
        assert.isTrue(GrantError.isGrantError(missing))
        assert.include(
          String(yield* Effect.flip(Grant.update(owner, { grant, remove: [transfers] }))),
          "NO_CALL_POLICY"
        )
      }))

    it.effect.skipIf(!chainTime)(
      "extends a grant's window, keeping its session and what its limits used",
      () =>
        Effect.gen(function*() {
          const { client } = yield* chainOf()
          // 01:00 UTC on 2026-01-02: the day's limits reset at the next midnight.
          yield* ChainClock.warp(Namera, 1_767_315_600n)
          const { grant, owner, sessionKey } = yield* sharedGrant()
          assert.isTrue((yield* send(yield* agentOf(grant, sessionKey), [transfer(60n)])).success)

          const { grant: extended, receipt } = yield* Grant.extendSync(owner, { grant, validUntil: 2_000_000_000 })
          assert.strictEqual(receipt.status, "success")
          assert.strictEqual(extended.id, grant.id)
          assert.strictEqual(extended.session.validUntil, 2_000_000_000)
          assert.strictEqual((yield* Grant.getStatus(client, { grant: extended })).validUntil, 2_000_000_000)
          assert.deepStrictEqual(yield* Grant.getRemainingLimit(client, { grant: extended, token }), {
            remaining: 40n,
            resetsAt: 1_767_398_400
          })
        })
    )

    it.effect.skipIf(!chainTime)(
      "renews a grant for a new key: the old agent is refused, the new one keeps the day's spending",
      () =>
        Effect.gen(function*() {
          const { client } = yield* chainOf()
          const { grant, owner, sessionKey } = yield* sharedGrant()
          assert.isTrue((yield* send(yield* agentOf(grant, sessionKey), [transfer(60n)])).success)

          const newKey = newOwner()
          const { grant: renewed } = yield* Grant.renewSync(owner, {
            grant,
            signer: yield* SessionKey.ecdsa(newKey.address)
          })
          assert.notStrictEqual(renewed.id, grant.id)
          assert.strictEqual((yield* Grant.getStatus(client, { grant })).state, "revoked")
          assert.strictEqual((yield* Grant.getStatus(client, { grant: renewed })).state, "active")
          yield* Grant.verify(client, renewed)

          assert.strictEqual(
            (yield* violationOf(send(yield* agentOf(grant, sessionKey), [transfer(1n)])))._tag,
            "SessionRevoked"
          )
          const agent = yield* agentOf(renewed, newKey)
          assert.strictEqual((yield* violationOf(send(agent, [transfer(41n)])))._tag, "SpendLimitExceeded")
          assert.isTrue((yield* send(agent, [transfer(40n)])).success)
        })
    )

    it.effect("refuses to renew a grant whose limits would start over, unless told to", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, owner, sessionKey } = yield* setUp([
          transfers,
          Policy.spend({ token, amount: 100n, period: "day" })
        ])
        const signer = yield* SessionKey.ecdsa(newAddress())

        assert.strictEqual(yield* reasonOf(Grant.renew(owner, { grant, signer })), "UsageNotShared")
        const { grant: renewed } = yield* Grant.renewSync(owner, { grant, signer, resetUsage: true })
        assert.strictEqual((yield* Grant.getStatus(client, { grant: renewed })).state, "active")
        assert.strictEqual(
          (yield* violationOf(send(yield* agentOf(grant, sessionKey), [transfer(1n)])))._tag,
          "SessionRevoked"
        )
      }))

    it.effect.skipIf(!chainTime)(
      "revokes every session of an account, and the unused grants it is given",
      () =>
        Effect.gen(function*() {
          const { client } = yield* chainOf()
          const first = yield* sharedGrant()
          const second = yield* sharedGrant(first.account)
          const unused = yield* sharedGrant(first.account)
          assert.isTrue((yield* send(yield* agentOf(first.grant, first.sessionKey), [transfer(1n)])).success)
          assert.isTrue((yield* send(yield* agentOf(second.grant, second.sessionKey), [transfer(1n)])).success)

          const receipt = yield* Grant.revokeAllSync(first.owner, { grants: [unused.grant] })
          assert.strictEqual(receipt?.status, "success")
          const states = yield* Effect.forEach(
            [first, second, unused],
            ({ grant }) => Grant.getStatus(client, { grant })
          )
          assert.deepStrictEqual(
            states.map((status) => status.state),
            ["revoked", "revoked", "revoked"]
          )
          assert.isUndefined(yield* Grant.revokeAll(first.owner, { grants: [unused.grant] }))
        })
    )

    it.effect.skipIf(!chainTime)(
      "reports its state over time, and its limits as they fill and reset",
      () =>
        Effect.gen(function*() {
          const { client } = yield* chainOf()
          // 01:00 UTC on the day the session ends, 2033-05-17: its window ends at 03:33:20.
          yield* ChainClock.warp(Namera, 1_999_904_400n)
          const { grant, sessionKey } = yield* setUp([transfers, Policy.spend({ token, amount: 150n, period: "day" })])
          assert.strictEqual((yield* Grant.getStatus(client, { grant })).state, "pending-enable")
          assert.isFalse(yield* Grant.isEnabled(client, { grant }))

          assert.isTrue((yield* send(yield* agentOf(grant, sessionKey), [transfer(100n)])).success)
          const active = yield* Grant.getStatus(client, { grant })
          assert.strictEqual(active.state, "active")
          assert.deepInclude(active.limits[0], {
            kind: "spend",
            budget: 150n,
            used: 100n,
            remaining: 50n,
            period: 86400,
            resetsAt: 1_999_987_200
          })
          assert.deepStrictEqual(yield* Grant.getRemainingLimit(client, { grant, token }), {
            remaining: 50n,
            resetsAt: 1_999_987_200
          })
          assert.isUndefined(yield* Grant.getRemainingLimit(client, { grant }))

          // The next day the budget is whole again; after the window the grant has expired.
          yield* ChainClock.warp(Namera, 1_999_987_200n)
          assert.deepInclude((yield* Grant.getStatus(client, { grant })).limits[0], { used: 0n, remaining: 150n })
          yield* ChainClock.warp(Namera, 2_000_000_001n)
          assert.strictEqual((yield* Grant.getStatus(client, { grant })).state, "expired")
        })
    )

    it.effect("lists the operations sent under it, and the sessions enabled on its account", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { account, grant, owner, sessionKey } = yield* setUp([transfers])
        const fromBlock = yield* Effect.promise(() => client.getBlockNumber())
        const first = yield* send(yield* agentOf(grant, sessionKey), [transfer(1n)])
        const second = yield* send(yield* Grant.toAccount(client, { grant, signer: sessionKey, lane: 3 }), [
          transfer(2n)
        ])
        // The account's other operations aren't the grant's: an owner operation enabling another session.
        yield* Grant.installSync(owner, {
          session: yield* Session.from({ ...grant.session, salt: `0x${"77".repeat(32)}` })
        })

        const usage = yield* Grant.getUsage(client, { grant, fromBlock, pageSize: 2n })
        assert.deepStrictEqual(usage.map((entry) => [entry.userOpHash, entry.mode, entry.lane, entry.success]), [
          [first.userOpHash, "enable", 0, true],
          [second.userOpHash, "use", 3, true]
        ])
        const listed = yield* Grant.list(client, { account: account.address, grants: [grant] })
        assert.strictEqual(listed.length, 2)
        assert.deepInclude(listed.find((entry) => entry.id === grant.id), { foreign: false, grant })
        assert.isTrue(listed.find((entry) => entry.id !== grant.id)!.foreign)
      }))

    it.effect("is revoked on every chain it covers", () =>
      Effect.gen(function*() {
        const owner = newOwner()
        const first = yield* deployedAccount({ owner })
        const other = yield* deployedAccount({ owner, on: "second" })
        const { session, sessionKey } = yield* sessionWith([transfers, gasLimit])
        const grant = yield* Grant.create({ account: [first, other], session })
        assert.isTrue((yield* send(yield* agentOf(grant, sessionKey), [transfer(1n)])).success)

        // Enabled on the first chain (removed), unused on the second (its enable signature revoked).
        const receipts = yield* Grant.revokeSync(
          [yield* bundlerClient(first), yield* bundlerClient(other, { on: "second" })],
          { grant }
        )
        assert.deepStrictEqual(receipts.map((receipt) => receipt?.status), ["success", "success"])
        const status = yield* Grant.getStatus([(yield* chainOf()).client, (yield* chainOf("second")).client], { grant })
        assert.deepStrictEqual(status.chains.map((chain) => chain.state), ["revoked", "revoked"])
        assert.strictEqual(status.state, "revoked")
      }))

    it.effect.skipIf(!chainTime)(
      "is watched: each change is reported once, until the watch is turned off",
      () =>
        Effect.gen(function*() {
          const chain = yield* chainOf()
          const { grant, owner, sessionKey } = yield* setUp([transfers, Policy.rateLimit({ count: 9, period: "day" })])
          const changes = yield* Queue.unbounded<string>()
          const watcher = Grant.watchStatus(chain.client, {
            grant,
            pollingInterval: 50,
            onChange: (status) => Queue.offerUnsafe(changes, `${status.state}:${status.limits[0]?.used}`)
          })

          assert.strictEqual(yield* Queue.take(changes), "pending-enable:0")
          assert.isTrue((yield* send(yield* agentOf(grant, sessionKey), [transfer(1n)])).success)
          // A revoked session's counters stay: usage is kept by configuration, not by enablement.
          assert.strictEqual(yield* Queue.take(changes), "active:1")
          yield* Grant.revokeSync(owner, { grant })
          assert.strictEqual(yield* Queue.take(changes), "revoked:1")
          watcher.off()

          yield* chain.mine()
          yield* Grant.getStatus(chain.client, { grant })
          assert.strictEqual(yield* Queue.size(changes), 0)
        })
    )
  })
})
