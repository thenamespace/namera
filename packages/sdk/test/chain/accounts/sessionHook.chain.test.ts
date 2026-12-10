import { assert } from "@effect/vitest"
import { AllowPolicy, ECDSASessionValidator, SessionHook, SmartSession } from "@namera-ai/contracts"
import { SmartAccount } from "@namera-ai/sdk/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { concat, encodeAbiParameters, encodeFunctionData, type Hex, keccak256, pad, parseAbi, toHex } from "viem"
import { entryPoint07Abi, entryPoint07Address, getUserOperationHash, toSmartAccount } from "viem/account-abstraction"

import { chainOf, deployedAccount, newOwner, refusal, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

// A session listing SessionHook (with no execution policies of its own) proves the dev bundler's ERC-7562
// validation accepts the hook's validation (its policy check reading the account) and its initialization (enable
// writes), and that the SDK installs the hook on a Kernel account deployed through its factory.

const recipient = newOwner().address
const SINGLE = pad("0x00", { dir: "right", size: 32 })
const execute = parseAbi(["function execute(bytes32 mode, bytes executionCalldata)"])
const sessionFor = (sessionKey: Hex) => ({
  sessionValidator: ECDSASessionValidator.v1.address,
  // ECDSASessionValidator's packed config: `uint8 threshold ‖ signer`.
  sessionValidatorInitData: concat(["0x01", sessionKey]),
  salt: pad("0x01"),
  userOpPolicies: [{
    policy: SessionHook.v1.address,
    initData: encodeAbiParameters([{ type: "tuple[]", components: [{ type: "address" }, { type: "bytes" }] }], [[]])
  }],
  erc7739Policies: { allowedERC7739Content: [], erc1271Policies: [] },
  // Smart Sessions matches a call without calldata by its value selector, 0xffffffff.
  actions: [{
    actionTargetSelector: "0xffffffff",
    actionTarget: recipient,
    actionPolicies: [{ policy: AllowPolicy.v1.address, initData: "0x" }]
  }],
  permitERC4337Paymaster: false,
  validAfter: 0,
  validUntil: 0
} as const)

// The nonce lane that routes an operation to Smart Sessions on Kernel.
const sessionNonceKey = BigInt(concat(["0x0001", SmartSession.v1.address, "0x0000"]))

/** What a session key signs for `hash`: Smart Sessions binds it to the permission id. */
const bound = (hash: Hex, permissionId: Hex): Hex =>
  keccak256(encodeAbiParameters([{ type: "bytes32" }, { type: "bytes32" }], [hash, permissionId]))

DevnetTest.layer(Namera)("SessionHook on a Kernel account", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("runs tagged session operations under ERC-7562, and refuses untagged ones", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const account = yield* deployedAccount({ deploy: false })
        yield* send(account, [{ to: recipient, value: 1n }])
        assert.isTrue(yield* SmartAccount.isSessionsInstalled(client, { address: account.address }))

        // The owner enables a session that lists SessionHook (initialized during this operation).
        const sessionKey = newOwner()
        const session = sessionFor(sessionKey.address)
        const enable = encodeFunctionData({
          abi: SmartSession.v1.abi,
          functionName: "enableSessions",
          args: [[session]]
        })
        assert.isTrue((yield* send(account, [{ to: SmartSession.v1.address, data: enable }])).success)
        const permissionId = yield* Effect.promise(() =>
          client.readContract({ ...SmartSession.v1, functionName: "getPermissionId", args: [session] })
        )
        const tag = yield* Effect.promise(() => client.readContract({ ...SessionHook.v1, functionName: "TAG" }))

        const agent = (tagged: boolean) =>
          Effect.promise(() =>
            toSmartAccount({
              client,
              entryPoint: { abi: entryPoint07Abi, address: entryPoint07Address, version: "0.7" },
              getAddress: async () => account.address,
              getFactoryArgs: async () => ({ factory: undefined, factoryData: undefined }),
              getNonce: () =>
                client.readContract({
                  address: entryPoint07Address,
                  abi: entryPoint07Abi,
                  functionName: "getNonce",
                  args: [account.address, sessionNonceKey]
                }),
              encodeCalls: async (calls) => {
                const call = encodeFunctionData({
                  abi: execute,
                  args: [
                    SINGLE,
                    concat([calls[0]!.to, toHex(calls[0]!.value ?? 0n, { size: 32 }), calls[0]!.data ?? "0x"])
                  ]
                })
                // Kernel runs Smart Sessions' operations through `executeUserOp` once SessionHook is bound.
                return concat(["0x8dd7712f", tagged ? concat([call, permissionId, tag]) : call])
              },
              getStubSignature: async () =>
                concat([
                  "0x00",
                  permissionId,
                  "0xfffffffffffffffffffffffffffffff0000000000000000000000000000000007aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa1c"
                ]),
              signMessage: async () => "0x",
              signTypedData: async () => "0x",
              signUserOperation: async ({ chainId = 31337, ...operation }) => {
                const hash = getUserOperationHash({
                  userOperation: { ...operation, sender: account.address, signature: "0x" },
                  entryPointAddress: entryPoint07Address,
                  entryPointVersion: "0.7",
                  chainId
                })
                return concat([
                  "0x00",
                  permissionId,
                  await sessionKey.signMessage({ message: { raw: bound(hash, permissionId) } })
                ])
              }
            })
          )

        assert.isTrue((yield* send(yield* agent(true), [{ to: recipient, value: 2n }])).success)
        assert.strictEqual(yield* Effect.promise(() => client.getBalance({ address: recipient })), 3n)
        assert.include(yield* refusal(send(yield* agent(false), [{ to: recipient, value: 2n }])), "AA23")
      }))
  })
})
