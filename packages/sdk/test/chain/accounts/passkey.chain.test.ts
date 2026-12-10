import { assert } from "@effect/vitest"
import { KernelAccount, SmartAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { zeroAddress } from "viem"
import type { WebAuthnAccount } from "viem/account-abstraction"

import { newPasskey } from "../../fixtures/passkeys.test-utils.ts"
import { bundlerClient, chainOf, fund, newOwner, reasonOf, refusal, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"
import { verifies } from "./accounts.test-utils.ts"

const ready = Effect.fnUntraced(function*(
  owner: WebAuthnAccount | { readonly passkeys: ReadonlyArray<WebAuthnAccount>; readonly threshold?: number },
  index?: bigint
) {
  const { client } = yield* chainOf()
  const account = yield* KernelAccount.from({ client, owner, index })
  yield* fund(account.address)
  return account
})

DevnetTest.layer(Namera)("a passkey Kernel account", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("runs user operations verified with the P-256 precompile, with Smart Sessions installed", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* ready(newPasskey())

        // The stub's backend byte asks for the precompile, which the devnet (Osaka) has.
        assert.strictEqual((yield* Effect.promise(() => account.getStubSignature())).slice(4, 6), "00")
        assert.isTrue((yield* send(account, [{ to: zeroAddress, value: 1n }])).success)
        assert.isTrue((yield* send(account, [{ to: zeroAddress, value: 2n }])).success)
        assert.isTrue(yield* SmartAccount.isSessionsInstalled(client, { address: account.address }))
      }))

    it.effect("signs ERC-1271 messages and typed data that viem verifies, before and after deployment", () =>
      Effect.gen(function*() {
        const account = yield* ready(newPasskey())

        assert.isTrue(yield* verifies(account))
        yield* send(account, [{ to: zeroAddress }])
        assert.isTrue(yield* verifies(account))
      }))

    it.effect("needs the threshold of its passkeys, one prompt each", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        let prompts = 0
        const onPrompt = () => {
          prompts += 1
        }
        const passkeys = [newPasskey({ onPrompt }), newPasskey({ onPrompt }), newPasskey({ onPrompt })]
        const account = yield* ready({ passkeys, threshold: 2 })
        prompts = 0

        assert.isTrue((yield* send(account, [{ to: zeroAddress, value: 1n }])).success)
        assert.strictEqual(prompts, 2)

        const short = yield* SmartAccount.fromAddress({
          client,
          address: account.address,
          owner: { passkeys: passkeys.slice(0, 1) }
        })
        assert.include(yield* refusal(send(short, [{ to: zeroAddress, value: 2n }])), "AA24")
      }))
  })
})

DevnetTest.layer(Namera)("passkey owners", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("bind ERC-1271 signatures to the account: another account of the same passkey rejects them", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const passkey = newPasskey()
        const first = yield* ready(passkey)
        const second = yield* ready(passkey, 1n)
        yield* send(first, [{ to: zeroAddress }])
        yield* send(second, [{ to: zeroAddress }])

        const signature = yield* Effect.promise(() => first.signMessage({ message: "hello" }))
        assert.isTrue(
          yield* Effect.promise(() => client.verifyMessage({ address: first.address, message: "hello", signature }))
        )
        assert.isFalse(
          yield* Effect.promise(() => client.verifyMessage({ address: second.address, message: "hello", signature }))
        )
      }))

    it.effect("sign user operations of three accounts with one prompt", () =>
      Effect.gen(function*() {
        let prompts = 0
        const passkey = newPasskey({
          onPrompt: () => {
            prompts += 1
          }
        })
        const accounts = yield* Effect.forEach([0n, 1n, 2n], (index) => ready(passkey, index))

        const prepared = yield* Effect.forEach(accounts, (account) =>
          Effect.gen(function*() {
            const bundler = yield* bundlerClient(account)
            const signature = yield* SmartAccount.getMultichainStubSignature(account, { count: accounts.length })
            const userOperation = yield* Effect.promise(() =>
              bundler.prepareUserOperation({ calls: [{ to: zeroAddress, value: 1n }], signature })
            )
            return { account, bundler, userOperation }
          }))
        prompts = 0
        const signatures = yield* SmartAccount.signUserOperations({ userOperations: prepared })
        assert.strictEqual(prompts, 1)

        for (const [index, { bundler, userOperation }] of prepared.entries()) {
          const receipt = yield* Effect.promise(async () =>
            bundler.waitForUserOperationReceipt({
              hash: await bundler.sendUserOperation({ ...userOperation, signature: signatures[index]! } as never)
            })
          )
          assert.isTrue(receipt.success)
        }
      }))

    it.effect("refuse multichain signing for accounts without passkeys or with other passkeys", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const ecdsa = yield* KernelAccount.from({ client, owner: newOwner() })
        const a = yield* ready(newPasskey())
        const b = yield* KernelAccount.from({ client, owner: newPasskey() })
        const bundler = yield* bundlerClient(a)
        const userOperation = yield* Effect.promise(() =>
          bundler.prepareUserOperation({ calls: [{ to: zeroAddress }] })
        )

        assert.strictEqual(
          yield* reasonOf(SmartAccount.getMultichainStubSignature(ecdsa, { count: 2 })),
          "InvalidOptions"
        )
        assert.strictEqual(
          yield* reasonOf(SmartAccount.signUserOperations({
            userOperations: [{ account: a, userOperation }, { account: b, userOperation }]
          })),
          "InvalidOptions"
        )
        assert.deepStrictEqual(yield* SmartAccount.signUserOperations({ userOperations: [] }), [])
      }))
  })
})
