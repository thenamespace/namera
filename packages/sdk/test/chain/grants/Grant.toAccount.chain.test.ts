import { assert } from "@effect/vitest"
import { External } from "@namera-ai/contracts"
import { LeanSphincs } from "@namera-ai/sdk"
import { Grant, Policy, SessionKey } from "@namera-ai/sdk/effect"
import { ChainClock } from "devnet/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { encodeFunctionData, hashTypedData, type Hex, parseAbi } from "viem"
import type { SmartAccount } from "viem/account-abstraction"

import { newPasskey } from "../../fixtures/passkeys.test-utils.ts"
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
import {
  addressOf,
  attempt,
  grantFor,
  isEnabled,
  newAddress,
  sessionWith,
  transfer as transferOf,
  violationOf
} from "./grants.test-utils.ts"

// The agent's account, driven only by viem's bundler client: the first operation enables the session (ENABLE mode)
// and deploys an undeployed account, later ones use it, lanes send in parallel, and session signatures verify through
// the account. With `check`, policy violations are refused before signing.

const token = newAddress()
const recipient = newAddress()
const stranger = newAddress()
const transfer = (amount: bigint) => transferOf(token, recipient, amount)
const transfers = Policy.erc20Transfer({ token, to: [recipient], amount: { lte: 100n } })

const permit = (value: bigint) => ({
  domain: { name: "Token", version: "1", chainId: 31337, verifyingContract: token },
  types: { Permit: [{ name: "spender", type: "address" }, { name: "value", type: "uint256" }] },
  primaryType: "Permit" as const,
  message: { spender: recipient, value }
})

/** What the verifying contract (the token) hears from the account when it checks a signature of `typedData`. */
const verifiedByToken = Effect.fnUntraced(function*(
  agent: SmartAccount,
  typedData: ReturnType<typeof permit>,
  signature: Hex
) {
  const { client } = yield* chainOf()
  return yield* Effect.promise(() =>
    client.readContract({
      account: token,
      address: agent.address,
      abi: parseAbi(["function isValidSignature(bytes32 hash, bytes signature) view returns (bytes4)"]),
      functionName: "isValidSignature",
      args: [hashTypedData(typedData), signature]
    })
  )
})

DevnetTest.layer(Namera)("Grant.toAccount", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("enables the session in its first operation and uses it in the next", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, sessionKey } = yield* grantFor([transfers, gasLimit])
        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey })
        assert.strictEqual(agent.address, addressOf(grant))

        assert.isTrue((yield* send(agent, [transfer(10n)])).success)
        assert.isTrue(yield* isEnabled(grant))
        assert.isTrue((yield* send(agent, [transfer(20n), transfer(30n)])).success)
      }))

    it.effect("sends on four lanes at once, each lane with its own nonce", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, sessionKey } = yield* grantFor([transfers, gasLimit])
        assert.isTrue(
          (yield* send(yield* Grant.toAccount(client, { grant, signer: sessionKey }), [transfer(1n)])).success
        )

        const agents = yield* Effect.forEach(
          [0, 1, 2, 3],
          (lane) => Grant.toAccount(client, { grant, signer: sessionKey, lane })
        )
        const nonces = yield* Effect.promise(() => Promise.all(agents.map((agent) => agent.getNonce())))
        assert.strictEqual(new Set(nonces).size, 4)
        const receipts = yield* Effect.forEach(
          agents,
          (agent, lane) => send(agent, [transfer(BigInt(lane + 1))]),
          { concurrency: "unbounded" }
        )
        assert.deepStrictEqual(receipts.map((receipt) => receipt.success), [true, true, true, true])
      }))

    it.effect("signs typed data its signing policy allows, as the verifying contract checks it", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, sessionKey } = yield* grantFor([
          transfers,
          Policy.signTypedData({ ...permit(0n), message: { spender: recipient, value: { lte: 10n } } }),
          gasLimit
        ])
        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey })
        const unchecked = yield* Grant.toAccount(client, { grant, signer: sessionKey, check: false })

        // Signatures need the session enabled: the first operation enables it.
        assert.strictEqual(
          (yield* violationOf(attempt(() => agent.signTypedData(permit(5n)))))._tag,
          "SessionNotEnabled"
        )
        assert.isTrue((yield* send(agent, [transfer(1n)])).success)

        const signature = yield* Effect.promise(() => agent.signTypedData(permit(5n)))
        assert.strictEqual(yield* verifiedByToken(agent, permit(5n), signature), "0x1626ba7e")
        // Only for the typed data it signed, and only when the verifying contract asks.
        assert.strictEqual(yield* verifiedByToken(agent, permit(6n), signature), "0xffffffff")
        assert.isFalse(
          yield* Effect.promise(() => client.verifyTypedData({ address: agent.address, ...permit(5n), signature }))
        )

        // A value over the policy's bound: refused before signing, and refused by the account when signed anyway.
        assert.strictEqual(
          (yield* violationOf(attempt(() => agent.signTypedData(permit(11n)))))._tag,
          "SignatureNotAllowed"
        )
        const overBound = yield* Effect.promise(() => unchecked.signTypedData(permit(11n)))
        assert.strictEqual(yield* verifiedByToken(agent, permit(11n), overBound), "0xffffffff")
      }))

    it.effect("stops signing when the session expires", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, sessionKey } = yield* grantFor([
          transfers,
          Policy.signTypedData({ ...permit(0n), message: { spender: recipient } }),
          gasLimit
        ])
        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey })
        const unchecked = yield* Grant.toAccount(client, { grant, signer: sessionKey, check: false })
        assert.isTrue((yield* send(agent, [transfer(1n)])).success)

        yield* ChainClock.warp(Namera, 2_000_000_001n)
        const signature = yield* Effect.promise(() => unchecked.signTypedData(permit(1n)))
        assert.strictEqual(yield* verifiedByToken(agent, permit(1n), signature), "0xffffffff")
        assert.deepInclude(yield* violationOf(attempt(() => agent.signTypedData(permit(1n)))), {
          _tag: "SessionExpired",
          validUntil: 2_000_000_000
        })
        assert.strictEqual((yield* violationOf(send(agent, [transfer(1n)])))._tag, "SessionExpired")
      }))

    it.effect("refuses calls its policies don't allow before signing", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, sessionKey } = yield* grantFor([transfers, gasLimit])
        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey })
        assert.isTrue((yield* send(agent, [transfer(1n)])).success)

        assert.deepInclude(yield* violationOf(send(agent, [transferOf(token, stranger, 1n)])), {
          _tag: "ArgumentRejected",
          call: 0,
          policy: "arguments"
        })
        assert.strictEqual((yield* violationOf(send(agent, [{ to: stranger, data: "0x" }])))._tag, "CallNotAllowed")
      }))

    it.effect.skipIf(!chainTime)(
      "refuses spending past a budget before signing, with what is left and when it resets",
      () =>
        Effect.gen(function*() {
          const { client } = yield* chainOf()
          // 01:00 UTC on 2026-01-02: a daily budget resets at the next UTC midnight (periods are epoch-aligned).
          yield* ChainClock.warp(Namera, 1_767_315_600n)
          const { grant, sessionKey } = yield* grantFor([
            transfers,
            Policy.spend({ token, amount: 100n, period: "day" }),
            gasLimit
          ])
          const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey })
          assert.isTrue((yield* send(agent, [transfer(60n)])).success)

          assert.deepInclude(yield* violationOf(send(agent, [transfer(50n)])), {
            _tag: "SpendLimitExceeded",
            attempted: 50n,
            remaining: 40n,
            resetsAt: 1_767_398_400
          })
          // Without the check, the bundler refuses it in validation instead.
          const unchecked = yield* Grant.toAccount(client, { grant, signer: sessionKey, check: false })
          assert.match(yield* refusal(send(unchecked, [transfer(50n)])), /AA2/)
        })
    )

    // Internal review, finding 1: the fallback (`Policy.anyCall`) never reaches the account's own modules, which take
    // its calls as configuration; the module probes Smart Sessions makes for that pass the bundler's ERC-7562 rules.
    it.effect("sends any call through Policy.anyCall, but never to the account's owner validator", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, sessionKey } = yield* grantFor([Policy.anyCall({ unsafe: true }), gasLimit])
        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey, check: false })

        assert.isTrue((yield* send(agent, [transfer(1n), { to: stranger, data: "0x12345678" }])).success)
        // `onUninstall(bytes)` on the owner's validator would remove the owner.
        const uninstall = encodeFunctionData({
          abi: parseAbi(["function onUninstall(bytes)"]),
          functionName: "onUninstall",
          args: ["0x"]
        })
        assert.match(
          yield* refusal(send(agent, [{ to: External.kernel["3.3"].ecdsaValidator, data: uninstall }])),
          /AA2|validateUserOp/
        )
      }))

    it.effect("sends with a passkey session key", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const passkey = newPasskey()
        const { grant } = yield* grantFor([transfers, gasLimit], {
          signer: yield* SessionKey.passkey({ publicKey: passkey.publicKey })
        })
        const agent = yield* Grant.toAccount(client, { grant, signer: passkey })

        assert.isTrue((yield* send(agent, [transfer(10n)])).success)
        assert.isTrue((yield* send(agent, [transfer(10n)])).success)
      }))

    // Kernel deploys through ZeroDev's staked FactoryStaker, so a bundler that enforces ERC-7562 accepts it.
    it.effect("deploys an undeployed Kernel account in the agent's first operation", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { grant, sessionKey } = yield* grantFor([transfers, gasLimit], { deploy: false })
        assert.isDefined(grant.accountType.deployment)
        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey })

        assert.isTrue((yield* send(agent, [transfer(10n)])).success)
        assert.isDefined(yield* Effect.promise(() => client.getCode({ address: agent.address })))
        assert.isTrue(yield* isEnabled(grant))
      }))

    it.effect("refuses a signer that isn't the session key, an uncovered chain and a lane out of range", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const second = yield* chainOf("second")
        const { grant, sessionKey } = yield* grantFor([transfers, gasLimit])

        assert.strictEqual(yield* reasonOf(Grant.toAccount(client, { grant, signer: newOwner() })), "SignerMismatch")
        assert.strictEqual(yield* reasonOf(Grant.toAccount(client, { grant, signer: newPasskey() })), "SignerMismatch")
        assert.strictEqual(
          yield* reasonOf(Grant.toAccount(second.client, { grant, signer: sessionKey })),
          "ChainNotCovered"
        )
        yield* Grant.toAccount(client, { grant, signer: sessionKey, lane: 2 ** 16 - 1 })
        assert.match(yield* refusal(Grant.toAccount(client, { grant, signer: sessionKey, lane: 2 ** 16 })), /lane/)
      }))

    it.effect("refuses an ENABLE operation over the mempool's 8,192 bytes, and uses the session once the owner enables it", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const tokens = Array.from({ length: 10 }, newAddress)
        const { session, sessionKey } = yield* sessionWith([
          ...tokens.map((each) => Policy.erc20Transfer({ token: each, to: [recipient], amount: { lte: 100n } })),
          gasLimit
        ])
        const account = yield* deployedAccount()
        const call = transferOf(tokens[0]!, recipient, 1n)
        const enabling = yield* Grant.toAccount(client, {
          grant: yield* Grant.create({ account, session }),
          signer: sessionKey
        })
        assert.strictEqual(yield* reasonOf(send(enabling, [call])), "EnableTooLarge")

        const { grant } = yield* Grant.installSync(yield* bundlerClient(account), { session })
        assert.isTrue((yield* send(yield* Grant.toAccount(client, { grant, signer: sessionKey }), [call])).success)
      }))

    // An enable operation carries the session and the owner's 5,646-byte signature: over ERC-7562's 8,192 bytes even
    // for a small session. The owner's own operations fit, so the owner installs the session and the agent uses it.
    it.effect("refuses a leanSPHINCS owner's ENABLE operation, and uses the session once the owner installs it", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { session, sessionKey } = yield* sessionWith([transfers, gasLimit])
        const owner = LeanSphincs.toOwner(LeanSphincs.randomSecretKey())
        const account = yield* deployedAccount({ owner })
        const enabling = yield* Grant.toAccount(client, {
          grant: yield* Grant.create({ account, session }),
          signer: sessionKey
        })
        assert.strictEqual(yield* reasonOf(send(enabling, [transfer(1n)])), "EnableTooLarge")

        const { grant } = yield* Grant.installSync(yield* bundlerClient(account), { session })
        assert.isTrue(
          (yield* send(yield* Grant.toAccount(client, { grant, signer: sessionKey }), [transfer(1n)])).success
        )
        assert.isTrue(yield* isEnabled(grant))
      }))

    it.effect("needs as many signers as the session key's threshold", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const [a, b, c] = [newOwner(), newOwner(), newOwner()]
        const { grant } = yield* grantFor([transfers, gasLimit], {
          signer: yield* SessionKey.ecdsaThreshold({ threshold: 2, signers: [a.address, b.address, c.address] })
        })

        assert.strictEqual(yield* reasonOf(Grant.toAccount(client, { grant, signer: a })), "SignerMismatch")
        const agent = yield* Grant.toAccount(client, { grant, signer: [c, a] })
        assert.isTrue((yield* send(agent, [transfer(1n)])).success)
      }))

    it.effect.skipIf(!chainTime)(
      "checks calls without a key, and simulates them once the account is deployed",
      () =>
        Effect.gen(function*() {
          const { client } = yield* chainOf()
          const { grant, sessionKey } = yield* grantFor([
            transfers,
            Policy.rateLimit({ count: 1, period: "day" }),
            gasLimit
          ], { deploy: false })

          assert.deepStrictEqual(yield* Grant.check(client, { grant, calls: [transfer(5n)] }), {
            ok: true,
            violations: [],
            simulation: undefined
          })
          const refused = yield* Grant.check(client, { grant, calls: [transfer(500n)] })
          assert.isFalse(refused.ok)
          assert.deepStrictEqual(refused.violations.map((violation) => violation._tag), ["ArgumentRejected"])

          assert.isTrue(
            (yield* send(yield* Grant.toAccount(client, { grant, signer: sessionKey }), [transfer(1n)])).success
          )
          const limited = yield* Grant.check(client, { grant, calls: [transfer(5n)] })
          assert.deepStrictEqual(limited.violations.map((violation) => violation._tag), ["RateLimited"])
          assert.deepStrictEqual(limited.simulation, { reverted: false })
        })
    )
  })
})
