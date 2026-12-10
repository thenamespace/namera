import { assert } from "@effect/vitest"
import { External, SmartSession } from "@namera-ai/contracts"
import { Grant, KernelAccount, Policy, Session, SessionKey, SmartAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { encodeFunctionData, parseAbi, parseEther, zeroAddress } from "viem"

import { newPasskey } from "../../fixtures/passkeys.test-utils.ts"
import { runsTaggedOperations } from "../accounts/sessionHook.test-utils.ts"
import { chainOf, delegatedAccount, gasLimit, newOwner, reasonOf, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

// Accounts on the owner's own address through EIP-7702. These run on Alto and Rundler only (vitest.config.ts):
// devnet 0.0.1's dev bundler refuses to estimate a Kernel 7702 operation (AA20).

const kernel = External.kernel["3.3"]
const typedData = {
  domain: { name: "Example", version: "1", chainId: 31337, verifyingContract: zeroAddress },
  types: { Mail: [{ name: "contents", type: "string" }] },
  primaryType: "Mail",
  message: { contents: "hello" }
} as const

DevnetTest.layer(Namera)("an EIP-7702 Kernel account", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("delegates the owner's address in its first operation, with Smart Sessions", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const owner = newOwner()
        const { account, receipt } = yield* delegatedAccount({ owner, calls: [{ to: zeroAddress, value: 1n }] })

        assert.strictEqual(account.address, owner.address)
        assert.isTrue(receipt.success)
        assert.strictEqual(
          yield* Effect.promise(() => client.getCode({ address: owner.address })),
          `0xef0100${kernel.implementation.slice(2).toLowerCase()}`
        )
        assert.isTrue(yield* SmartAccount.isSessionsInstalled(client, { address: owner.address }))

        const recipient = newOwner().address
        const batch = yield* send(account, [{ to: recipient, value: parseEther("0.1") }, { to: recipient, value: 1n }])
        assert.isTrue(batch.success)
        const signature = yield* Effect.promise(() => account.signTypedData(typedData))
        assert.isTrue(
          yield* Effect.promise(() => client.verifyTypedData({ address: account.address, ...typedData, signature }))
        )
      }))

    it.effect("is detected as a delegation, and reads its own key as its only owner", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const owner = newOwner()
        const { account } = yield* delegatedAccount({ owner })

        assert.deepInclude(yield* SmartAccount.detect(client, { address: owner.address }), {
          type: "kernel",
          version: "3.3",
          eip7702: true,
          sessionsInstalled: true
        })
        assert.deepStrictEqual(yield* SmartAccount.detect(client, { address: newOwner().address }), {
          type: "undeployed"
        })
        assert.deepStrictEqual(yield* SmartAccount.getOwners(client, { address: owner.address }), [
          { type: "key", validator: owner.address, owners: [owner.address], threshold: 1 }
        ])
        assert.strictEqual(
          yield* reasonOf(SmartAccount.replaceOwnerCalls(account, { owner, with: newOwner() })),
          "OperationNotSupported"
        )
      }))

    it.effect("refuses a passkey owner", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { account } = yield* delegatedAccount()
        const passkey = newPasskey()

        assert.strictEqual(
          yield* reasonOf(KernelAccount.fromEip7702({ client, owner: passkey as never })),
          "InvalidOptions"
        )
        assert.strictEqual(
          yield* reasonOf(SmartAccount.fromAddress({ client, address: account.address, owner: passkey })),
          "InvalidOptions"
        )
      }))

    it.effect("runs tagged SessionHook operations, and refuses untagged ones", () =>
      Effect.gen(function*() {
        const { account } = yield* delegatedAccount()
        yield* runsTaggedOperations(account)
      }))

    // The account checks the owner's raw EIP-712 signature against its own address, not through a validator.
    it.effect("signs a grant with its own key, which the agent's first operation enables", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { account } = yield* delegatedAccount()
        const token = newOwner().address
        const recipient = newOwner().address
        const sessionKey = newOwner()
        const session = yield* Session.from({
          signer: yield* SessionKey.ecdsa(sessionKey.address),
          validUntil: 2_000_000_000,
          policies: [Policy.erc20Transfer({ token, to: [recipient], amount: { lte: 100n } }), gasLimit]
        })
        const grant = yield* Grant.create({ account, session })
        yield* Grant.verify(client, grant)

        const agent = yield* Grant.toAccount(client, { grant, signer: sessionKey })
        const transfer = {
          to: token,
          data: encodeFunctionData({
            abi: parseAbi(["function transfer(address to, uint256 amount)"]),
            functionName: "transfer",
            args: [recipient, 1n]
          })
        }
        assert.isTrue((yield* send(agent, [transfer])).success)
        assert.isTrue(
          yield* Effect.promise(() =>
            client.readContract({
              ...SmartSession.v1,
              functionName: "isPermissionEnabled",
              args: [Session.getPermissionId(session), account.address]
            })
          )
        )
      }))
  })
})
