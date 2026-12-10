import { assert } from "@effect/vitest"
import { External } from "@namera-ai/contracts"
import { KernelAccount, SmartAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { zeroAddress } from "viem"

import { newPasskey } from "../../fixtures/passkeys.test-utils.ts"
import { bundlerClient, chainOf, fund, newOwner, reasonOf, refusal, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

type Owner = Parameters<typeof KernelAccount.from>[0]["owner"]

const build = Effect.fnUntraced(function*(owner: Owner) {
  const { client } = yield* chainOf()
  const account = yield* KernelAccount.from({ client, owner })
  yield* fund(account.address)
  yield* send(account, [{ to: zeroAddress }])
  return account
})

/** The account as `owner` signs for it. */
const as = Effect.fnUntraced(function*(account: SmartAccount.SmartAccount, owner: Owner) {
  const { client } = yield* chainOf()
  return yield* SmartAccount.fromAddress({ client, address: account.address, owner })
})

const sends = Effect.fnUntraced(function*(account: SmartAccount.SmartAccount) {
  return (yield* send(account, [{ to: zeroAddress, value: 1n }])).success
})

const fails = Effect.fnUntraced(function*(account: SmartAccount.SmartAccount) {
  assert.include(yield* refusal(send(account, [{ to: zeroAddress, value: 1n }])), "AA24")
})

const ownerSet = Effect.fnUntraced(function*(account: SmartAccount.SmartAccount) {
  const { client } = yield* chainOf()
  return (yield* SmartAccount.getOwners(client, { address: account.address }))[0]
})

DevnetTest.layer(Namera)("owners of a Kernel account", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("reads its key owner or its passkeys, and nothing before deployment", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const key = newOwner()
        const passkey = newPasskey()
        const keyed = yield* build(key)
        const passkeyed = yield* build(passkey)

        assert.deepStrictEqual(yield* SmartAccount.getOwners(client, { address: keyed.address }), [
          { type: "key", validator: External.kernel["3.3"].ecdsaValidator, owners: [key.address], threshold: 1 }
        ])
        const set = yield* ownerSet(passkeyed)
        assert.strictEqual(set?.type, "passkey")
        assert.strictEqual(set?.type === "passkey" ? set.passkeys[0]?.publicKey : undefined, passkey.publicKey)
        assert.strictEqual(set?.threshold, 1)

        const undeployed = yield* KernelAccount.from({ client, owner: newOwner() })
        assert.deepStrictEqual(yield* SmartAccount.getOwners(client, { address: undeployed.address }), [])
        assert.strictEqual(
          yield* reasonOf(SmartAccount.addOwnerCalls(undeployed, { owner: newPasskey() })),
          "OperationNotSupported"
        )
      }))

    it.effect("adds a passkey that then signs, and raises the threshold to need both", () =>
      Effect.gen(function*() {
        const [first, second] = [newPasskey(), newPasskey()]
        const account = yield* build(first)

        yield* SmartAccount.addOwnerSync(yield* bundlerClient(account), { owner: second })
        assert.isTrue(yield* sends(yield* as(account, second)))

        yield* SmartAccount.setThresholdSync(yield* bundlerClient(account), { threshold: 2 })
        assert.strictEqual((yield* ownerSet(account))?.threshold, 2)
        assert.isTrue(yield* sends(yield* as(account, { passkeys: [first, second], threshold: 2 })))
        // Refused before sending: the threshold would be unreachable.
        assert.strictEqual(
          yield* reasonOf(SmartAccount.removeOwnerCalls(account, { owner: first })),
          "ThresholdUnreachable"
        )
      }))

    it.effect("removes a passkey, which then can't sign", () =>
      Effect.gen(function*() {
        const [first, second] = [newPasskey(), newPasskey()]
        const account = yield* build({ passkeys: [first, second], threshold: 1 })

        yield* SmartAccount.removeOwnerSync(yield* bundlerClient(yield* as(account, second)), { owner: first })
        const set = yield* ownerSet(account)
        assert.deepStrictEqual(set?.type === "passkey" ? set.passkeys.map(({ publicKey }) => publicKey) : [], [
          second.publicKey
        ])
        yield* fails(yield* as(account, first))
        assert.isTrue(yield* sends(yield* as(account, second)))
      }))

    it.effect("replaces a passkey, and its key, in one operation each", () =>
      Effect.gen(function*() {
        const [passkey, replacement] = [newPasskey(), newPasskey()]
        const passkeyed = yield* build(passkey)
        yield* SmartAccount.replaceOwnerSync(yield* bundlerClient(passkeyed), { owner: passkey, with: replacement })
        yield* fails(yield* as(passkeyed, passkey))
        assert.isTrue(yield* sends(yield* as(passkeyed, replacement)))

        const [key, next] = [newOwner(), newOwner()]
        const keyed = yield* build(key)
        yield* SmartAccount.replaceOwnerSync(yield* bundlerClient(keyed), { owner: key, with: next })
        yield* fails(yield* as(keyed, key))
        assert.isTrue(yield* sends(yield* as(keyed, next)))
        const set = yield* ownerSet(keyed)
        assert.deepStrictEqual(set?.type === "key" ? set.owners : [], [next.address])
      }))

    it.effect("adds passkeys to an account owned by a key, and a key to one owned by passkeys", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const key = newOwner()
        const passkey = newPasskey()
        const keyed = yield* build(key)
        yield* SmartAccount.addOwnerValidatorSync(yield* bundlerClient(keyed), { owner: passkey })
        assert.isTrue(yield* sends(yield* as(keyed, passkey)))
        assert.isTrue(yield* sends(yield* as(keyed, key)))
        assert.deepStrictEqual(
          (yield* SmartAccount.getOwners(client, { address: keyed.address })).map(({ type }) => type),
          ["key", "passkey"]
        )

        const other = newOwner()
        const passkeyed = yield* build(newPasskey())
        yield* SmartAccount.addOwnerValidatorSync(yield* bundlerClient(passkeyed), { owner: other })
        assert.isTrue(yield* sends(yield* as(passkeyed, other)))
        // With both kinds, a threshold must say which owners it is for.
        assert.strictEqual(
          yield* reasonOf(SmartAccount.setThresholdCalls(passkeyed, { threshold: 1 })),
          "InvalidOptions"
        )
      }))

    it.effect("refuses changes it can't make before sending them", () =>
      Effect.gen(function*() {
        const key = newOwner()
        const account = yield* build(key)

        assert.strictEqual(
          yield* reasonOf(SmartAccount.removeOwnerCalls(account, { owner: newOwner() })),
          "OwnerNotFound"
        )
        assert.strictEqual(
          yield* reasonOf(SmartAccount.addOwnerCalls(account, { owner: newPasskey() })),
          "OperationNotSupported"
        )
        assert.strictEqual(
          yield* reasonOf(SmartAccount.addOwnerValidatorCalls(account, { owner: newOwner() })),
          "OperationNotSupported"
        )
        assert.strictEqual(
          yield* reasonOf(SmartAccount.replaceOwnerCalls(account, { owner: key, with: newPasskey() })),
          "InvalidOptions"
        )
        // Kernel's key validator holds one key: it is replaced, never added to or removed.
        assert.strictEqual(
          yield* reasonOf(SmartAccount.addOwnerCalls(account, { owner: newOwner() })),
          "OperationNotSupported"
        )
        assert.strictEqual(
          yield* reasonOf(SmartAccount.removeOwnerCalls(account, { owner: key })),
          "OperationNotSupported"
        )
        assert.strictEqual(
          yield* reasonOf(SmartAccount.setThresholdCalls(account, { threshold: 1 })),
          "OperationNotSupported"
        )
      }))
  })
})
