import { Effect } from "effect"
import { encodeFunctionData, type Hex, pad, parseAbi } from "viem"
import {
  entryPoint07Address,
  getUserOperationHash,
  type SmartAccount,
  toPackedUserOperation,
  type UserOperation
} from "viem/account-abstraction"

import { bundlerClient, chainOf } from "../chain.test-utils.ts"

// ERC-7562 [OP-011] and [OP-080]: opcodes an entity may not use during validation.
export const banned = new Set([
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

/** A tracer that records, per step in a `traced` contract, banned opcodes and storage slots, and every keccak preimage with its hash. */
export const tracerOf = (traced: ReadonlyArray<string>) =>
  `{
  steps: [], hashes: [], pending: null, traced: ${JSON.stringify(traced)}, banned: ${JSON.stringify([...banned])},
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
    if (this.traced.indexOf(address) === -1) return;
    if (op === "SLOAD" || op === "SSTORE") this.steps.push({ address: address, op: op, slot: log.stack.peek(0).toString(16) });
    else if (this.banned.indexOf(op) !== -1) this.steps.push({ address: address, op: op });
  },
  fault: function() {},
  result: function() { return { steps: this.steps, hashes: this.hashes }; }
}`

export type Trace = {
  readonly steps: ReadonlyArray<{ readonly address: string; readonly op: string; readonly slot?: string }>
  readonly hashes: ReadonlyArray<{ readonly input: Hex; readonly output: string }>
}

/** Whether a slot is associated with `account`: its address, or `keccak256(account ‖ x) + n` with n < 128. */
export const associated = (trace: Trace, account: Hex) => {
  const prefix = pad(account.toLowerCase() as Hex).toLowerCase()
  const bases = trace.hashes.filter(({ input }) => input.toLowerCase().startsWith(prefix)).map(({ output }) =>
    BigInt(`0x${output}`)
  )
  return (slot: string) => {
    const value = BigInt(`0x${slot}`)
    return value === BigInt(account) || bases.some((base) => value >= base && value - base < 128n)
  }
}

/** Traces the account's `validateUserOp` of `signer`'s signed operation for `calls`, as a bundler would. */
export const traceValidation = Effect.fnUntraced(function*(
  signer: SmartAccount,
  account: Hex,
  calls: ReadonlyArray<{ readonly to: Hex; readonly data?: Hex; readonly value?: bigint }>,
  traceWith: string
) {
  const chain = yield* chainOf()
  const bundler = yield* bundlerClient(signer)
  const prepared = (yield* Effect.promise(() => bundler.prepareUserOperation({ calls: [...calls] }))) as UserOperation<
    "0.7"
  >
  const signature = yield* Effect.promise(() => signer.signUserOperation(prepared) as Promise<Hex>)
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
