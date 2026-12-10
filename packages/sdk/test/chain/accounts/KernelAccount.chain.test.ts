import { assert } from "@effect/vitest"
import { External, SmartSession } from "@namera-ai/contracts"
import { KernelAccount, SmartAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { toKernelSmartAccount } from "permissionless/accounts"
import { decodeFunctionData, parseAbi, zeroAddress } from "viem"
import { entryPoint07Address } from "viem/account-abstraction"

import { chainOf, fund, newOwner, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

const kernel = External.kernel["3.3"]
const sameBytes = (a: string | undefined, b: string | undefined) => a?.toLowerCase() === b?.toLowerCase()
const typedData = {
  domain: { name: "Example", version: "1", chainId: 31337, verifyingContract: zeroAddress },
  types: { Mail: [{ name: "contents", type: "string" }] },
  primaryType: "Mail",
  message: { contents: "hello" }
} as const

const fundedAccount = Effect.fnUntraced(function*() {
  const { client } = yield* chainOf()
  const account = yield* KernelAccount.from({ client, owner: newOwner() })
  yield* fund(account.address)
  return account
})

/** Whether viem verifies the account's ERC-1271 signatures of a message and of typed data. */
const verifies = Effect.fnUntraced(function*(account: KernelAccount.KernelAccount) {
  const { client } = yield* chainOf()
  return yield* Effect.promise(async () =>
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
})

DevnetTest.layer(Namera)("KernelAccount", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    const pair = Effect.gen(function*() {
      const { client } = yield* chainOf()
      const owner = newOwner()
      const ours = yield* KernelAccount.from({ client, owner, sessions: false })
      const reference = yield* Effect.promise(() =>
        toKernelSmartAccount({
          client,
          owners: [owner],
          version: "0.3.3",
          entryPoint: { address: entryPoint07Address, version: "0.7" }
        })
      )
      return { ours, reference }
    })

    it.effect("matches permissionless's Kernel 3.3 address, factory, nonce and call encoding", () =>
      Effect.gen(function*() {
        const { ours, reference } = yield* pair
        const calls = [{ to: zeroAddress, value: 1n }, { to: SmartSession.v1.address, data: "0x1234" as const }]

        assert.strictEqual(ours.address, reference.address)
        const [factory, referenceFactory] = yield* Effect.promise(() =>
          Promise.all([ours.getFactoryArgs(), reference.getFactoryArgs()])
        )
        assert.strictEqual(factory.factory, referenceFactory.factory)
        assert.isTrue(sameBytes(factory.factoryData, referenceFactory.factoryData))
        const nonces = yield* Effect.promise(() => Promise.all([ours.getNonce(), reference.getNonce()]))
        assert.strictEqual(nonces[0], nonces[1])
        for (const batch of [[calls[0]!], calls]) {
          const [encoded, expected] = yield* Effect.promise(() =>
            Promise.all([ours.encodeCalls(batch), reference.encodeCalls(batch)])
          )
          assert.isTrue(sameBytes(encoded, expected))
        }
        const stubs = yield* Effect.promise(() => Promise.all([ours.getStubSignature(), reference.getStubSignature()]))
        assert.strictEqual(stubs[0], stubs[1])
      }))

    it.effect("matches permissionless's Kernel 3.3 user operation, message and typed data signatures", () =>
      Effect.gen(function*() {
        const { ours, reference } = yield* pair
        const operation = {
          sender: ours.address,
          nonce: 0n,
          callData: "0x" as const,
          callGasLimit: 1n,
          verificationGasLimit: 1n,
          preVerificationGas: 1n,
          maxFeePerGas: 1n,
          maxPriorityFeePerGas: 1n,
          signature: "0x" as const
        }
        const [signed, expected] = yield* Effect.promise(() =>
          Promise.all([ours.signUserOperation(operation), reference.signUserOperation(operation)])
        )
        assert.strictEqual(signed, expected)
        const messages = yield* Effect.promise(() =>
          Promise.all([ours.signMessage({ message: "hello" }), reference.signMessage({ message: "hello" })])
        )
        assert.isTrue(sameBytes(messages[0], messages[1]))
        const typed = yield* Effect.promise(() =>
          Promise.all([ours.signTypedData(typedData), reference.signTypedData(typedData)])
        )
        assert.isTrue(sameBytes(typed[0], typed[1]))
      }))

    it.effect("deploys through the staked FactoryStaker to the address the factory computes, offline", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* KernelAccount.from({ client, owner: newOwner(), index: 7n })
        const { factory, factoryData } = yield* Effect.promise(() => account.getFactoryArgs())

        assert.strictEqual(factory, kernel.factoryStaker)
        const [forwardedTo, data, salt] = decodeFunctionData({
          abi: parseAbi(["function deployWithFactory(address factory, bytes createData, bytes32 salt)"]),
          data: factoryData!
        }).args
        assert.strictEqual(forwardedTo, kernel.factory)
        const predicted = yield* Effect.promise(() =>
          client.readContract({
            address: kernel.factory,
            abi: parseAbi(["function getAddress(bytes data, bytes32 salt) view returns (address)"]),
            functionName: "getAddress",
            args: [data, salt]
          })
        )
        assert.strictEqual(account.address, predicted)
        assert.deepStrictEqual(account.namera, { type: "kernel", version: "3.3", entryPoint: "0.7", eip7702: false })
      }))

    it.effect("deploys with Smart Sessions in its first operation, then transfers and batches", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* fundedAccount()

        assert.isTrue((yield* send(account, [{ to: zeroAddress, value: 1n }])).success)
        assert.isTrue(yield* SmartAccount.isSessionsInstalled(client, { address: account.address }))

        const recipient = newOwner().address
        assert.isTrue((yield* send(account, [{ to: recipient, value: 2n }, { to: recipient, value: 3n }])).success)
        assert.strictEqual(yield* Effect.promise(() => client.getBalance({ address: recipient })), 5n)
      }))

    it.effect("signs ERC-1271 messages and typed data that viem verifies, before and after deployment", () =>
      Effect.gen(function*() {
        const account = yield* fundedAccount()

        assert.isTrue(yield* verifies(account))
        yield* send(account, [{ to: zeroAddress }])
        assert.isTrue(yield* verifies(account))
      }))
  })
})
