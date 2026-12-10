// Namera's policies inside ERC-4337 validation, checked against ERC-7562 as public bundlers check it. The bundler
// enforces the rules on every operation; these tests pin them to the policy contracts themselves: a tracer records
// every opcode and storage slot the policies touch while the account validates a real session operation, so a
// regression names the policy and the slot.
import { assert } from "@effect/vitest"
import {
  AllowPolicy,
  ApprovalPolicy,
  ArgPolicy,
  ECDSASessionValidator,
  GasPolicy,
  RateLimitPolicy,
  SmartSession,
  SpendPolicy,
  ValuePolicy
} from "@namera-ai/contracts"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { toKernelSmartAccount } from "permissionless/accounts"
import {
  concat,
  encodeAbiParameters,
  encodeFunctionData,
  type Hex,
  keccak256,
  pad,
  parseAbi,
  parseEther,
  toHex
} from "viem"
import {
  entryPoint07Abi,
  entryPoint07Address,
  getUserOperationHash,
  toPackedUserOperation,
  toSmartAccount,
  type UserOperation
} from "viem/account-abstraction"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"

import { bundlerClient, chainOf, refusal, send } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"

const DAY = 86_400n
const token = privateKeyToAccount(generatePrivateKey()).address
const spender = privateKeyToAccount(generatePrivateKey()).address
const recipient = privateKeyToAccount(generatePrivateKey()).address
const sessionKey = privateKeyToAccount(generatePrivateKey())

// What a session key signs for `hash`: Smart Sessions binds it to the permission id.
const bound = (hash: Hex, permissionId: Hex): Hex =>
  keccak256(encodeAbiParameters([{ type: "bytes32" }, { type: "bytes32" }], [hash, permissionId]))

const erc20 = parseAbi(["function transfer(address to, uint256 amount)", "function approve(address, uint256)"])
const execute = parseAbi(["function execute(bytes32 mode, bytes executionCalldata)"])
const SINGLE = pad("0x00", { dir: "right", size: 32 })
const BATCH = pad("0x01", { dir: "right", size: 32 })

const policy = (address: Hex, initData: Hex) => ({ policy: address, initData })

// The session: transfers of at most 100 (ArgPolicy) within 100 per day (SpendPolicy), approvals of the one spender
// (ApprovalPolicy), native transfers (AllowPolicy) within 1 ether per day (ValuePolicy), 10 operations per hour (counted
// under a usage key) and a gas budget.
const session = {
  sessionValidator: ECDSASessionValidator.v1.address,
  // ECDSASessionValidator's packed config: `uint8 threshold ‖ signer`.
  sessionValidatorInitData: concat(["0x01", sessionKey.address]),
  salt: pad("0x01"),
  userOpPolicies: [
    policy(
      SpendPolicy.v1.address,
      encodeAbiParameters(
        [{
          type: "tuple[]",
          components: [
            { type: "address" },
            { type: "uint256" },
            { type: "uint256" },
            { type: "bool" },
            { type: "bool" },
            { type: "uint8" }
          ]
        }],
        [[[token, 100n, DAY, false, false, 0]]]
      )
    ),
    policy(
      ValuePolicy.v1.address,
      encodeAbiParameters([{ type: "uint256" }, { type: "uint256" }], [parseEther("1"), DAY])
    ),
    // With a usage key, so the trace covers the counter it shares across sessions too.
    policy(
      RateLimitPolicy.v1.address,
      encodeAbiParameters([{ type: "uint256" }, { type: "uint256" }, { type: "bytes32" }], [
        10n,
        3600n,
        keccak256(toHex("agent"))
      ])
    ),
    policy(
      GasPolicy.v1.address,
      encodeAbiParameters([{ type: "uint256" }, { type: "uint256" }], [parseEther("1"), DAY])
    )
  ],
  erc7739Policies: { allowedERC7739Content: [], erc1271Policies: [] },
  actions: [
    {
      actionTargetSelector: "0xa9059cbb",
      actionTarget: token,
      actionPolicies: [
        policy(
          ArgPolicy.v1.address,
          encodeAbiParameters(
            [{ type: "tuple[]", components: [{ type: "uint8" }, { type: "uint256" }, { type: "bytes32[]" }] }],
            [[[3, 32n, [pad(toHex(100))]]]]
          )
        )
      ]
    },
    {
      actionTargetSelector: "0x095ea7b3",
      actionTarget: token,
      actionPolicies: [
        policy(
          ApprovalPolicy.v1.address,
          // `(address[] spenders, (address token, uint256 maxAmount)[] caps)`: the one spender, up to 50 of the token.
          encodeAbiParameters(
            [{ type: "address[]" }, {
              type: "tuple[]",
              components: [{ name: "token", type: "address" }, { name: "maxAmount", type: "uint256" }]
            }],
            [[spender], [{ token, maxAmount: 50n }]]
          )
        )
      ]
    },
    // Smart Sessions matches a call without calldata by its value selector, 0xffffffff.
    {
      actionTargetSelector: "0xffffffff",
      actionTarget: recipient,
      actionPolicies: [policy(AllowPolicy.v1.address, "0x")]
    }
  ],
  permitERC4337Paymaster: false,
  validAfter: 0,
  validUntil: 0
} as const

const smartSessionAbi = SmartSession.v1.abi

const policies = [AllowPolicy, ArgPolicy, ApprovalPolicy, SpendPolicy, ValuePolicy, RateLimitPolicy, GasPolicy].map(
  (contract) => contract.v1.address.toLowerCase()
)

// ERC-7562 [OP-011] and [OP-080]: opcodes an entity may not use during validation.
const banned = new Set([
  "GASPRICE",
  "GASLIMIT",
  "DIFFICULTY",
  "PREVRANDAO",
  "TIMESTAMP",
  "BASEFEE",
  "BLOCKHASH",
  "NUMBER",
  "SELFBALANCE",
  "BALANCE",
  "ORIGIN",
  "GAS",
  "CREATE",
  "CREATE2",
  "COINBASE",
  "SELFDESTRUCT",
  "BLOBHASH",
  "BLOBBASEFEE",
  "INVALID"
])

// Records, per step in a policy contract, banned opcodes and storage slots, and every keccak preimage with its hash.
const tracerOf = (traced: ReadonlyArray<string>) =>
  `{
  steps: [], hashes: [], pending: null, policies: ${JSON.stringify(traced)}, banned: ${JSON.stringify([...banned])},
  step: function(log) {
    if (this.pending !== null) {
      this.hashes.push({ input: this.pending, output: log.stack.peek(0).toString(16) });
      this.pending = null;
    }
    var op = log.op.toString();
    if (op === "KECCAK256") {
      var offset = log.stack.peek(0).valueOf();
      var length = log.stack.peek(1).valueOf();
      this.pending = toHex(log.memory.slice(offset, offset + length));
    }
    var address = toHex(log.contract.getAddress()).toLowerCase();
    if (this.policies.indexOf(address) === -1) return;
    if (op === "SLOAD" || op === "SSTORE") this.steps.push({ address: address, op: op, slot: log.stack.peek(0).toString(16) });
    else if (this.banned.indexOf(op) !== -1) this.steps.push({ address: address, op: op });
  },
  fault: function() {},
  result: function() { return { steps: this.steps, hashes: this.hashes }; }
}`
const tracer = tracerOf(policies)

type Trace = {
  readonly steps: ReadonlyArray<{ readonly address: string; readonly op: string; readonly slot?: string }>
  readonly hashes: ReadonlyArray<{ readonly input: Hex; readonly output: string }>
}

// A slot is associated with `account` if it is the account's address or `keccak256(account ‖ x) + n`, n < 128.
const associated = (trace: Trace, account: Hex) => {
  const prefix = pad(account.toLowerCase() as Hex).toLowerCase()
  const bases = trace.hashes.filter(({ input }) => input.toLowerCase().startsWith(prefix)).map(({ output }) =>
    BigInt(`0x${output}`)
  )
  return (slot: string) => {
    const value = BigInt(`0x${slot}`)
    return value === BigInt(account) || bases.some((base) => value >= base && value - base < 128n)
  }
}

type Agent = Awaited<ReturnType<typeof toSmartAccount>>

const setUp = Effect.fnUntraced(function*(sessions: ReadonlyArray<typeof session> = [session]) {
  const chain = yield* chainOf()
  const client = chain.client
  const owner = privateKeyToAccount(generatePrivateKey())
  const kernel = yield* Effect.promise(() =>
    toKernelSmartAccount({
      client,
      owners: [owner],
      version: "0.3.3",
      entryPoint: { address: entryPoint07Address, version: "0.7" }
    })
  )
  yield* chain.setBalance({ address: kernel.address, value: parseEther("10") })

  // The owner installs Smart Sessions (as a validator for `execute`) and enables the session directly.
  const installData = concat([
    "0x0000000000000000000000000000000000000001",
    encodeAbiParameters([{ type: "bytes" }, { type: "bytes" }, { type: "bytes" }], ["0x", "0x", "0xe9ae5c53"])
  ])
  const install = encodeFunctionData({
    abi: parseAbi(["function installModule(uint256, address, bytes)"]),
    args: [1n, SmartSession.v1.address, installData]
  })
  assert.isTrue((yield* send(kernel, [{ to: kernel.address, data: install }])).success)
  const enable = encodeFunctionData({ abi: smartSessionAbi, functionName: "enableSessions", args: [[...sessions]] })
  assert.isTrue((yield* send(kernel, [{ to: SmartSession.v1.address, data: enable }])).success)

  const permissionId = yield* Effect.promise(() =>
    client.readContract({
      address: SmartSession.v1.address,
      abi: smartSessionAbi,
      functionName: "getPermissionId",
      args: [sessions[0]!]
    })
  )
  return { kernel, permissionId }
})

// The session key's view of the account: Kernel's nonce lane for Smart Sessions, USE-mode signatures, and the
// agent's time appended to `execute`.
const sessionAccount = Effect.fnUntraced(function*(address: Hex, permissionId: Hex, offset: bigint = 0n) {
  const { client } = yield* chainOf()
  const time = async () => (await client.getBlock()).timestamp + offset
  return yield* Effect.promise(() =>
    toSmartAccount({
      client,
      entryPoint: { abi: entryPoint07Abi, address: entryPoint07Address, version: "0.7" },
      getAddress: async () => address,
      getFactoryArgs: async () => ({ factory: undefined, factoryData: undefined }),
      getNonce: () =>
        client.readContract({
          address: entryPoint07Address,
          abi: entryPoint07Abi,
          functionName: "getNonce",
          args: [address, BigInt(concat(["0x0001", SmartSession.v1.address, "0x0000"]))]
        }),
      encodeCalls: async (calls) => {
        const data = calls.length === 1
          ? encodeFunctionData({
            abi: execute,
            args: [SINGLE, concat([calls[0]!.to, toHex(calls[0]!.value ?? 0n, { size: 32 }), calls[0]!.data ?? "0x"])]
          })
          : encodeFunctionData({
            abi: execute,
            args: [
              BATCH,
              encodeAbiParameters(
                [{ type: "tuple[]", components: [{ type: "address" }, { type: "uint256" }, { type: "bytes" }] }],
                [calls.map((call) => [call.to, call.value ?? 0n, call.data ?? "0x"] as const)]
              )
            ]
          })
        return concat([data, toHex(await time(), { size: 32 })])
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
          userOperation: { ...operation, sender: address, signature: "0x" },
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
})

// Traces the account's `validateUserOp` of the agent's signed operation for `calls`, as a bundler would.
const traceValidation = Effect.fnUntraced(function*(
  agent: Agent,
  account: Hex,
  calls: ReadonlyArray<{ readonly to: Hex; readonly data?: Hex; readonly value?: bigint }>,
  traceWith: string
) {
  const chain = yield* chainOf()
  const bundler = yield* bundlerClient(agent)
  const prepared = (yield* Effect.promise(() => bundler.prepareUserOperation({ calls: [...calls] }))) as UserOperation<
    "0.7"
  >
  const signature = yield* Effect.promise(() => agent.signUserOperation(prepared) as Promise<Hex>)
  const operation = { ...prepared, signature }
  const hash = getUserOperationHash({
    userOperation: operation,
    entryPointAddress: entryPoint07Address,
    entryPointVersion: "0.7",
    chainId: 31337
  })
  const validate = encodeFunctionData({
    abi: parseAbi([
      "struct PackedUserOperation { address sender; uint256 nonce; bytes initCode; bytes callData; bytes32 accountGasLimits; uint256 preVerificationGas; bytes32 gasFees; bytes paymasterAndData; bytes signature; }",
      "function validateUserOp(PackedUserOperation userOp, bytes32 userOpHash, uint256 missingAccountFunds) returns (uint256)"
    ]),
    args: [toPackedUserOperation(operation), hash, 0n]
  })
  const request = chain.client.request as (args: { method: string; params: unknown }) => Promise<unknown>
  return (yield* Effect.promise(() =>
    request({
      method: "debug_traceCall",
      params: [{ from: entryPoint07Address, to: account, data: validate }, "latest", { tracer: traceWith }]
    })
  )) as Trace
})

DevnetTest.layer(Namera)("Namera's policies under ERC-7562", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("validate a session operation without banned opcodes or unassociated storage, and enforce its budget", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { kernel, permissionId } = yield* setUp()
        const agent = yield* sessionAccount(kernel.address, permissionId)
        const calls = [
          { to: token, data: encodeFunctionData({ abi: erc20, functionName: "transfer", args: [recipient, 60n] }) },
          { to: token, data: encodeFunctionData({ abi: erc20, functionName: "approve", args: [spender, 50n] }) },
          { to: recipient, value: 1n }
        ]

        const trace = yield* traceValidation(agent, kernel.address, calls, tracer)

        const isAssociated = associated(trace, kernel.address)
        const storage = trace.steps.filter(({ op }) => op === "SLOAD" || op === "SSTORE")
        assert.isAbove(storage.length, 0)
        assert.deepStrictEqual(trace.steps.filter(({ op }) => banned.has(op)), [])
        assert.deepStrictEqual(storage.filter(({ slot }) => !isAssociated(slot!)), [])
        assert.deepStrictEqual(
          [...new Set(storage.map(({ address }) => address))].sort(),
          policies.filter((address) => storage.some((step) => step.address === address)).sort()
        )

        assert.isTrue((yield* send(agent, calls)).success)
        assert.strictEqual(yield* Effect.promise(() => client.getBalance({ address: recipient })), 1n)
        assert.include(yield* refusal(send(agent, [calls[0]!])), "AA23")
      }))

    it.effect("refuse an operation that claims a time in a later period", () =>
      Effect.gen(function*() {
        const { kernel, permissionId } = yield* setUp()
        const agent = yield* sessionAccount(kernel.address, permissionId, DAY)
        const transfer = {
          to: token,
          data: encodeFunctionData({ abi: erc20, functionName: "transfer", args: [recipient, 1n] })
        }

        assert.match(yield* refusal(send(agent, [transfer])), /AA22|not due|validAfter/i)
      }))

    // A downstream policy on `PolicyBase`'s hooks (contracts/test/utils/PointerPolicy.sol): its config lives in an
    // SSTORE2 data contract written when the owner enables the session, and validation reads its code (EXTCODECOPY)
    // through a pointer in account-associated storage. Two sessions with the same config share the data contract.
    it.effect("read a content-addressed config from its data contract within ERC-7562", () =>
      Effect.gen(function*() {
        const chain = yield* chainOf()
        const { client } = chain
        const initcode = readFileSync(
          fileURLToPath(new URL("../../../../../contracts/test/fixtures/pointer-policy.initcode.hex", import.meta.url)),
          "utf8"
        ).trim() as Hex
        const { address: pointerPolicy } = yield* chain.deploy({ artifact: { abi: [], bytecode: initcode } })
        const config = encodeAbiParameters([{ type: "uint256[]" }], [
          Array.from({ length: 40 }, (_, i) => BigInt(i + 1))
        ])
        const withPointer = (salt: Hex) => ({
          ...session,
          salt,
          userOpPolicies: [...session.userOpPolicies, policy(pointerPolicy, config)]
        })

        const { kernel, permissionId } = yield* setUp([withPointer(pad("0x02")), withPointer(pad("0x03"))] as never)
        const pointerOf = (salt: Hex) =>
          Effect.promise(async () => {
            const id = await client.readContract({
              address: SmartSession.v1.address,
              abi: smartSessionAbi,
              functionName: "getPermissionId",
              args: [withPointer(salt) as never]
            })
            // The policy keys configs by the multiplexer that set them, its caller.
            return client.readContract({
              account: SmartSession.v1.address,
              address: pointerPolicy,
              abi: parseAbi(["function pointerOf(bytes32 id, address account) view returns (address)"]),
              functionName: "pointerOf",
              args: [keccak256(concat([kernel.address, id])), kernel.address]
            })
          })
        assert.strictEqual(yield* pointerOf(pad("0x02")), yield* pointerOf(pad("0x03")))

        const agent = yield* sessionAccount(kernel.address, permissionId)
        const calls = [{ to: recipient, value: 1n }]
        const trace = yield* traceValidation(
          agent,
          kernel.address,
          calls,
          tracerOf([...policies, pointerPolicy.toLowerCase()])
        )

        const isAssociated = associated(trace, kernel.address)
        assert.isAbove(trace.steps.filter(({ address }) => address === pointerPolicy.toLowerCase()).length, 0)
        assert.deepStrictEqual(trace.steps.filter(({ op }) => banned.has(op)), [])
        assert.deepStrictEqual(trace.steps.filter(({ slot }) => slot !== undefined && !isAssociated(slot)), [])
        assert.isTrue((yield* send(agent, calls)).success)
      }))
  })
})
