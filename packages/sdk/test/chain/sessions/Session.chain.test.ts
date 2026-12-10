import { assert } from "@effect/vitest"
import { SmartSession } from "@namera-ai/contracts"
import { Grant, Policy, Session, SessionKey } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import * as P256 from "ox/P256"
import * as PublicKey from "ox/PublicKey"
import { encodeFunctionData } from "viem"

import { bundlerClient, chainOf, deployedAccount, gasLimit, newOwner, refusal, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

// Compiled sessions against the deployed contracts: the permission id Smart Sessions computes, and on Kernel that what
// a session's policies allow passes validation and what they don't is refused. Tokens and routers are plain
// addresses: policies run during validation, so calls to them only need to execute.

const sessionKey = newOwner()
const token = newOwner().address
const router = newOwner().address
const recipient = newOwner().address
const stranger = newOwner().address

const routerAbi = [{
  type: "function",
  name: "swap",
  stateMutability: "payable",
  inputs: [{
    name: "params",
    type: "tuple",
    components: [{ name: "recipient", type: "address" }, { name: "fee", type: "uint24" }, {
      name: "amountIn",
      type: "uint256"
    }]
  }],
  outputs: []
}] as const

const swap = (to: `0x${string}`, amountIn: bigint) => ({
  to: router,
  data: encodeFunctionData({ abi: routerAbi, functionName: "swap", args: [{ recipient: to, fee: 500, amountIn }] })
})

const sessionWith = Effect.fnUntraced(function*(policies: ReadonlyArray<Policy.Policy>) {
  const signer = yield* SessionKey.ecdsa(sessionKey.address)
  const validUntil = (yield* Session.now()) + 30 * 86400
  return yield* Session.from({ signer, validUntil, policies })
})

const isEnabled = Effect.fnUntraced(function*(session: Session.Session, address: `0x${string}`) {
  const { client } = yield* chainOf()
  return yield* Effect.promise(() =>
    client.readContract({
      ...SmartSession.v1,
      functionName: "isPermissionEnabled",
      args: [Session.getPermissionId(session), address]
    })
  )
})

DevnetTest.layer(Namera)("Session", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("getPermissionId equals what Smart Sessions computes for the compiled session, for each kind of key", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const passkey = PublicKey.toHex(P256.getPublicKey({ privateKey: P256.randomPrivateKey() }))
        const sessions = [
          yield* sessionWith([Policy.nativeTransfer({ to: recipient })]),
          yield* Session.from({
            signer: yield* SessionKey.passkey({ publicKey: passkey }),
            validUntil: "never",
            unsafe: true,
            policies: [Policy.anyCall({ unsafe: true })]
          })
        ]

        for (const session of sessions) {
          const onChain = yield* Effect.promise(() =>
            client.readContract({
              ...SmartSession.v1,
              functionName: "getPermissionId",
              args: [Session.toSmartSession(session)]
            })
          )
          assert.strictEqual(onChain, Session.getPermissionId(session))
        }
      }))

    it.effect("a compiled session checks a struct's fields and a native transfer's value, and refuses the rest", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* deployedAccount()
        const session = yield* sessionWith([
          Policy.function({
            address: router,
            abi: routerAbi,
            functionName: "swap",
            args: { params: { recipient, amountIn: { lte: 50n } } }
          }),
          Policy.nativeTransfer({ to: recipient, value: { lte: 5n } }),
          gasLimit
        ])
        const { grant } = yield* Grant.installSync(yield* bundlerClient(account), { session })
        assert.isTrue(yield* isEnabled(session, account.address))
        // Without the SDK's own check, the bundler's validation is what refuses.
        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey, check: false })

        assert.isTrue((yield* send(agent, [swap(recipient, 50n), { to: recipient, value: 5n }])).success)
        assert.match(yield* refusal(send(agent, [swap(recipient, 51n)])), /AA2/)
        assert.match(yield* refusal(send(agent, [{ to: recipient, value: 6n }])), /AA2/)
        assert.match(yield* refusal(send(agent, [{ to: stranger, value: 1n }])), /AA2/)
      }))

    it.effect("enables a session using every limit and signing policy, as their contracts accept the compiled configs", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* deployedAccount()
        const session = yield* sessionWith([
          Policy.anyCall({ unsafe: true }),
          Policy.approvals({ tokens: [token], spenders: [router], maxAmount: 10n }),
          Policy.spend({ token, amount: 1n, period: "lifetime" }),
          Policy.value({ amount: 1n, period: "week" }),
          Policy.rateLimit({ count: 3, period: "week" }),
          Policy.gas({ maxCost: 10n ** 18n, period: "day" }),
          Policy.signTypedData({
            domain: { name: "Token", version: "1", chainId: client.chain.id, verifyingContract: token },
            types: { Permit: [{ name: "spender", type: "address" }, { name: "value", type: "uint256" }] },
            primaryType: "Permit",
            message: { spender: router, value: { lte: 10n } }
          })
        ])
        const data = encodeFunctionData({
          abi: SmartSession.v1.abi,
          functionName: "enableSessions",
          args: [[Session.toSmartSession(session)]]
        })

        assert.isTrue((yield* send(account, [{ to: SmartSession.v1.address, data }])).success)
        assert.isTrue(yield* isEnabled(session, account.address))
      }))
  })
})
