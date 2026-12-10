import { assert } from "@effect/vitest"
import { Grant, Policy, Session, SessionKey } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { parseEther } from "viem"

import { chainOf, deployedAccount, newOwner, reasonOf, refusal, send } from "../chain.test-utils.ts"
import Namera, { chainTime } from "../devnet.ts"

// Arc's USDC is one balance through its native currency (18 decimals) and its ERC-20 at 0x3600… (6 decimals). A spend
// limit on that address counts native value too, as SpendPolicy does on chain: the devnet holds the same bytecode, and
// the alias follows the token's address, not the chain.

const ARC_USDC = "0x3600000000000000000000000000000000000000" as const
const recipient = newOwner().address

DevnetTest.layer(Namera)("a spend limit on Arc's USDC", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect.skipIf(!chainTime)(
      "counts native value, rounded up to the ERC-20's 6 decimals, before signing and on chain",
      () =>
        Effect.gen(function*() {
          const { client } = yield* chainOf()
          const sessionKey = newOwner()
          const account = yield* deployedAccount()
          const session = yield* Session.from({
            signer: yield* SessionKey.ecdsa(sessionKey.address),
            validUntil: (yield* Session.now()) + 86_400,
            policies: [
              Policy.nativeTransfer({ to: recipient }),
              Policy.spend({ token: ARC_USDC, amount: 1_000n, period: "day" }),
              Policy.gas({ maxCost: 10n ** 18n, period: "day" })
            ]
          })
          const grant = yield* Grant.create({ account, session })
          const transfer = Effect.fnUntraced(function*(value: bigint, check = true) {
            const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey, check })
            return yield* send(agent, [{ to: recipient, value }])
          })

          assert.isTrue((yield* transfer(parseEther("0.0006"))).success)
          const { limits } = yield* Grant.getStatus(client, { grant })
          assert.strictEqual(limits.find((limit) => limit.kind === "spend")!.used, 600n)

          assert.strictEqual(yield* reasonOf(transfer(parseEther("0.0004") + 1n)), "SpendLimitExceeded")
          assert.match(yield* refusal(transfer(parseEther("0.0004") + 1n, false)), /AA2|validateUserOp/)
          assert.isTrue((yield* transfer(parseEther("0.0004"))).success)
        })
    )
  })
})
