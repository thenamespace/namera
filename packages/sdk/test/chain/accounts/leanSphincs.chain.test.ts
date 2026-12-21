import { assert } from "@effect/vitest"
import { LeanSphincsValidator } from "@namera-ai/contracts"
import { Keystore, LeanSphincs } from "@namera-ai/sdk"
import { KernelAccount, SmartAccount } from "@namera-ai/sdk/effect"
import * as LeanSphincsCore from "@namera-ai/sdk/internal/core/account/leanSphincs"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { type Hex, keccak256, pad, slice, toHex, zeroAddress } from "viem"
import { generatePrivateKey } from "viem/accounts"

import { aaOf, bundlerClient, chainOf, delegatedAccount, fund, newOwner, reasonOf, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

// A leanSPHINCS key takes most of a second to make and a signature a tenth of one: each test makes one or two keys, so
// it stays within the time limit on a CI runner.

type Owner = Parameters<typeof KernelAccount.from>[0]["owner"]

const typedData = {
  domain: { name: "Example", version: "1", chainId: 31337, verifyingContract: zeroAddress },
  types: { Mail: [{ name: "contents", type: "string" }] },
  primaryType: "Mail",
  message: { contents: "hello" }
} as const

const newLeanSphincs = () => LeanSphincs.toOwner(LeanSphincs.randomSecretKey())

/** A leanSPHINCS public key as the owner functions take it, without making the key. */
const keyRef = () => ({ type: "leanSphincs", publicKey: `${generatePrivateKey()}0badc0de` }) as const

/** `verify`'s words: the key's `P` and `root`, and the hash signed as `hash ‖ 0x00000000`. */
const verifyArgs = (
  publicKey: Hex,
  hash: Hex,
  signature: Hex
) => [
  pad(slice(publicKey, 0, 18), { dir: "right" }),
  pad(slice(publicKey, 18), { dir: "right" }),
  hash,
  pad("0x"),
  signature
]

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
  assert.strictEqual(yield* aaOf(send(account, [{ to: zeroAddress, value: 1n }])), "AA24")
})

DevnetTest.layer(Namera)("a leanSPHINCS Kernel account", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("matches LeanSphincsValidator's ERC-1271 digest and verification", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const secretKey = LeanSphincs.randomSecretKey()
        const publicKey = LeanSphincs.getPublicKey({ secretKey })
        const [account, hash] = [newOwner().address, keccak256(toHex("hello"))]
        const read = (functionName: "replaySafeHash" | "verify", args: ReadonlyArray<unknown>) =>
          Effect.promise(() =>
            client.readContract({
              address: LeanSphincsValidator.addressV1,
              abi: LeanSphincsValidator.abiV1,
              functionName,
              args: args as never
            })
          )

        assert.strictEqual(
          yield* read("replaySafeHash", [account, hash]),
          LeanSphincsCore.replaySafeHash({
            validator: LeanSphincsValidator.addressV1,
            chainId: client.chain.id,
            account,
            hash
          })
        )
        assert.isTrue(
          yield* read("verify", verifyArgs(publicKey, hash, LeanSphincs.sign({ payload: hash, secretKey })))
        )
        assert.isFalse(yield* read("verify", verifyArgs(publicKey, hash, LeanSphincsCore.stubSignature)))
      }))

    it.effect("deploys and sends with its owner's signatures, and reads it as its only owner", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const owner = newLeanSphincs()
        const account = yield* build(owner)
        assert.isTrue(yield* sends(account))
        assert.deepStrictEqual(yield* SmartAccount.getOwners(client, { address: account.address }), [
          { type: "leanSphincs", validator: LeanSphincsValidator.addressV1, publicKey: owner.publicKey, threshold: 1 }
        ])
      }))

    it.effect("signs ERC-1271 messages and typed data that viem verifies", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* build(newLeanSphincs())
        const verified = yield* Effect.promise(async () =>
          await client.verifyMessage({
            address: account.address,
            message: "hello",
            signature: await account.signMessage({ message: "hello" })
          })
          && await client.verifyTypedData({
            address: account.address,
            ...typedData,
            signature: await account.signTypedData(typedData)
          })
        )
        assert.isTrue(verified)
      }))

    it.effect("refuses another key's signatures", () =>
      Effect.gen(function*() {
        const account = yield* build(newLeanSphincs())
        yield* fails(yield* as(account, newLeanSphincs()))
      }))

    it.effect("signs with a key in a store", () =>
      Effect.gen(function*() {
        const store = Keystore.memory()
        const key = yield* Effect.promise(() => Keystore.create(store, { curve: "lean-sphincs" }))
        const owner = yield* Effect.promise(() => LeanSphincs.fromKeystore(store, { id: key.id }))
        assert.isTrue(yield* sends(yield* build(owner)))
      }))

    it.effect("rotates its key in one operation", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const [owner, next] = [newLeanSphincs(), newLeanSphincs()]
        const account = yield* build(owner)
        yield* SmartAccount.replaceOwnerSync(yield* bundlerClient(account), { owner, with: next })
        yield* fails(yield* as(account, owner))
        assert.isTrue(yield* sends(yield* as(account, next)))
        const [set] = yield* SmartAccount.getOwners(client, { address: account.address })
        assert.strictEqual(set?.type === "leanSphincs" ? set.publicKey : undefined, next.publicKey)
      }))

    it.effect("refuses a key it doesn't hold, and a second key, before sending", () =>
      Effect.gen(function*() {
        const owner = newLeanSphincs()
        const account = yield* build(owner)
        assert.strictEqual(
          yield* reasonOf(SmartAccount.replaceOwnerCalls(account, { owner: keyRef(), with: keyRef() })),
          "OwnerNotFound"
        )
        assert.strictEqual(
          yield* reasonOf(SmartAccount.addOwnerCalls(account, { owner: keyRef() })),
          "OperationNotSupported"
        )
        assert.strictEqual(
          yield* reasonOf(SmartAccount.addOwnerValidatorCalls(account, { owner })),
          "OperationNotSupported"
        )
      }))

    it.effect("is added to an account owned by a key, which both then sign for", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const [key, owner] = [newOwner(), newLeanSphincs()]
        const keyed = yield* build(key)
        yield* SmartAccount.addOwnerValidatorSync(yield* bundlerClient(keyed), { owner })
        assert.isTrue(yield* sends(yield* as(keyed, owner)))
        assert.isTrue(yield* sends(yield* as(keyed, key)))
        assert.deepStrictEqual(
          (yield* SmartAccount.getOwners(client, { address: keyed.address })).map(({ type }) => type),
          ["key", "leanSphincs"]
        )
      }))

    it.effect("is refused where it can't work", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const owner = newLeanSphincs()
        const { account: delegated } = yield* delegatedAccount()

        const reasons = yield* Effect.all([
          reasonOf(KernelAccount.fromEip7702({ client, owner: owner as never })),
          reasonOf(SmartAccount.fromAddress({ client, address: delegated.address, owner })),
          reasonOf(KernelAccount.from({ client, owner: { ...owner, publicKey: `0x${"00".repeat(36)}` } })),
          reasonOf(KernelAccount.from({ client, owner: { ...owner, publicKey: "0x01" } }))
        ])
        assert.deepStrictEqual(reasons, ["InvalidOptions", "InvalidOptions", "InvalidOptions", "InvalidOptions"])
      }))
  })
})
