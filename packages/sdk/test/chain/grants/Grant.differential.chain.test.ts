import { assert, describe } from "@effect/vitest"
import { Grant, Policy } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Context, Effect, Layer, Schema } from "effect"
import { encodeFunctionData, type Hex, parseAbi } from "viem"
import type { SmartAccount } from "viem/account-abstraction"

import { chainOf, gasLimit, send } from "../chain.test-utils.ts"
import Namera, { chainTime } from "../devnet.ts"
import { grantFor, newAddress, transfer } from "./grants.test-utils.ts"

// The evaluator against the contracts: for generated batches of calls (around each condition's and budget's
// boundaries), `Grant.check`'s verdict is the chain's: an operation it passes is included, one it refuses is refused
// by the bundler's validation. A property's runs share one account, so budgets fill up across them.

const token = newAddress()
const recipient = newAddress()
const payee = newAddress()
const stranger = newAddress()

const pay = (to: Hex, value: bigint) => ({ to, value, data: "0x" as Hex })
const approve = encodeFunctionData({
  abi: parseAbi(["function approve(address, uint256)"]),
  functionName: "approve",
  args: [recipient, 1n]
})

// Mostly calls the conditions allow, so budgets fill up across a property's runs, and some just outside a condition
// or that nothing allows.
const candidates = [
  transfer(token, recipient, 0n),
  transfer(token, recipient, 50n),
  transfer(token, recipient, 75n),
  transfer(token, recipient, 100n),
  pay(payee, 400n),
  pay(payee, 800n),
  pay(payee, 1000n),
  transfer(token, recipient, 101n),
  transfer(token, stranger, 1n),
  pay(payee, 1001n),
  pay(stranger, 1n),
  { to: stranger, data: "0x12345678" as Hex },
  { to: token, data: approve }
] as const
const allowed = Schema.Literals([0, 1, 2, 3, 4, 5, 6])
const any = Schema.Literals([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])

class Enabled extends Context.Service<Enabled, { readonly grant: Grant.Grant; readonly agent: SmartAccount }>()(
  "test/Grant.differential/Enabled"
) {}

// The session's first operation (ENABLE mode, the slowest for the bundler to simulate) runs before each property.
const enabled = Layer.effect(
  Enabled,
  Effect.gen(function*() {
    const { client } = yield* chainOf()
    const { grant, sessionKey } = yield* grantFor([
      Policy.erc20Transfer({ token, to: [recipient], amount: { lte: 100n } }),
      Policy.nativeTransfer({ to: [payee], value: { lte: 1000n } }),
      Policy.spend({ token, amount: 150n, period: "day" }),
      Policy.value({ amount: 1500n, period: "day" }),
      gasLimit
    ])
    const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey, check: false })
    assert.isTrue((yield* send(agent, [transfer(token, recipient, 1n)])).success)
    return { grant, agent }
  }).pipe(Effect.orDie)
)

// Rundler checks validity windows against the wall clock, and every seed sends under a grant.
describe.skipIf(!chainTime)("Grant.check against the chain", () => {
  DevnetTest.layer(Namera)("on devnet", (it) => {
    // A few short properties with their own seeds, so each stays within the test time limit: the bundler simulates and
    // traces each operation.
    for (const seed of [12, 34, 56, 78, 90]) {
      it.layer(Layer.provideMerge(enabled, DevnetTest.isolated(Namera)))(`seed ${seed}`, (it) => {
        it.effect.prop("agrees with the chain on what is included", {
          first: allowed,
          second: any,
          alone: Schema.Boolean
        }, ({ alone, first, second }) =>
          Effect.gen(function*() {
            const { client } = yield* chainOf()
            const { agent, grant } = yield* Enabled
            const calls = alone ? [candidates[first]] : [candidates[first], candidates[second]]
            const { violations } = yield* Grant.check(client, { grant, calls })

            const included = yield* send(agent, calls).pipe(
              Effect.match({
                onSuccess: (receipt) => receipt.success,
                onFailure: (error) => {
                  assert.match(String(error), /AA2|validateUserOp|reverted/)
                  return false
                }
              })
            )
            assert.strictEqual(
              violations.length === 0,
              included,
              `calls ${alone ? first : `${first}, ${second}`}: ${
                violations.map((violation) => violation._tag).join(", ")
              }`
            )
          }), { arbitrary: { runs: 3, seed } })
      })
    }
  })
})
