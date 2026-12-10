import { assert } from "@effect/vitest"
import { SmartSession } from "@namera-ai/contracts"
import { Grant, Policy, Session } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"

import { newPasskey } from "../../fixtures/passkeys.test-utils.ts"
import { bundlerClient, chainOf, deployedAccount, gasLimit, newOwner, reasonOf, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"
import { grantFor, isEnabled, newAddress, sessionWith, transfer } from "./grants.test-utils.ts"

// The owner signs once and sends nothing; the agent's first operation (through `Grant.toAccount`) enables the session
// (Smart Sessions' ENABLE mode) and uses it.

const token = newAddress()
const recipient = newAddress()
const transfers = Policy.erc20Transfer({ token, to: [recipient], amount: { lte: 100n } })
const call = transfer(token, recipient, 10n)

DevnetTest.layer(Namera)("Grant", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("signs the contract's session digest, and verifies", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { account, grant, session } = yield* grantFor([transfers, gasLimit])

        const onChain = yield* Effect.promise(() =>
          client.readContract({
            ...SmartSession.v1,
            functionName: "getSessionDigest",
            args: [Session.getPermissionId(session), account.address, Session.toSmartSession(session), 1]
          })
        )
        assert.strictEqual(grant.chains[0]!.sessionDigest, onChain)
        yield* Grant.verify(client, grant)
      }))

    it.effect("verifies, and refuses an altered session, another owner's signature or an uncovered chain", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const second = yield* chainOf("second")
        const { grant, session } = yield* grantFor([transfers, gasLimit])
        const stranger = yield* Grant.create({ account: yield* deployedAccount(), session })

        const altered: Grant.Grant = {
          ...grant,
          session: { ...grant.session, policies: [Policy.erc20Transfer({ token, amount: { lte: 1000n } })] }
        }
        assert.strictEqual(yield* reasonOf(Grant.verify(client, altered)), "DigestMismatch")
        const signedByStranger: Grant.Grant = {
          ...grant,
          chains: [{ ...grant.chains[0]!, signature: stranger.chains[0]!.signature }]
        }
        assert.strictEqual(yield* reasonOf(Grant.verify(client, signedByStranger)), "InvalidSignature")
        assert.strictEqual(yield* reasonOf(Grant.verify(second.client, grant)), "ChainNotCovered")
      }))

    it.effect("is enabled by the owner with installSync, without a signature", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* deployedAccount()
        const { session, sessionKey } = yield* sessionWith([transfers, gasLimit])
        const { grant, receipt } = yield* Grant.installSync(yield* bundlerClient(account), { session })

        assert.strictEqual(receipt.status, "success")
        assert.isTrue(yield* isEnabled(grant))
        assert.strictEqual(grant.chains[0]!.signature, "0x")
        yield* Grant.verify(client, grant)
        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey })
        assert.isTrue((yield* send(agent, [call])).success)
      }))

    it.effect("is signed by a passkey owner through WebAuthnValidator", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* deployedAccount({ owner: newPasskey() })
        const { grant, sessionKey } = yield* grantFor([transfers, gasLimit], { account })
        yield* Grant.verify(client, grant)

        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey })
        assert.isTrue((yield* send(agent, [call])).success)
        assert.isTrue(yield* isEnabled(grant))
      }))

    const multichain = Effect.fnUntraced(function*(options: { readonly deployFirst: boolean }) {
      const owner = newOwner()
      const first = yield* deployedAccount({ owner, deploy: options.deployFirst })
      const other = yield* deployedAccount({ owner, on: "second" })
      assert.strictEqual(other.address, first.address)
      const { session, sessionKey } = yield* sessionWith([transfers, gasLimit])
      return { sessionKey, grant: yield* Grant.create({ account: [first, other], session }) }
    })

    it.effect("covers both chains of a multichain grant, signed once per chain, and verifies on each", () =>
      Effect.gen(function*() {
        const { grant } = yield* multichain({ deployFirst: true })

        assert.deepStrictEqual(grant.chains.map((chain) => chain.chain), ["eip155:31337", "eip155:31338"])
        // Kernel binds the chain in its ERC-1271 domain.
        assert.notStrictEqual(grant.chains[0]!.signature, grant.chains[1]!.signature)
        yield* Grant.verify((yield* chainOf()).client, grant)
        yield* Grant.verify((yield* chainOf("second")).client, grant)
      }))

    it.effect("enables a multichain grant on the second chain by the agent's first operation there", () =>
      Effect.gen(function*() {
        // Only the second chain's account needs to exist: the grant's first-chain entry isn't used here.
        const { grant, sessionKey } = yield* multichain({ deployFirst: false })
        const agent = yield* Grant.toAccount((yield* chainOf("second")).client, { grant, signer: sessionKey })

        assert.isTrue((yield* send(agent, [call], { on: "second" })).success)
        assert.isTrue(yield* isEnabled(grant, { on: "second" }))
        assert.isFalse(yield* isEnabled(grant))
      }))
  })
})
