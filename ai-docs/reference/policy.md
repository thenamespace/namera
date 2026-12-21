# Policy

Policies: everything a session allows or limits.

Call policies say what the agent may call, limit policies how
much and how often, signing policies what it may sign, and execution policies check each operation around its
calls.

**Details**

Three rules hold for every session:

- Deny by default: the agent may only make calls a call policy allows.
- Every policy must pass: a call must be allowed and every limit must still have room.
- Limits apply to everything they are about: `Policy.spend({ token })` counts every transfer and approval of that
  token in the session.

Each builder returns a plain value; `Session.from` checks it and `Session` compiles it to Namera's policy contracts.

```ts
import { Policy } from "@namera-ai/sdk"
```

## Models

### Condition

`Since 2.0.0` `Experimental`

A condition on a value: the value itself (equal), a list (one of), or one bound: `{ lt }`, `{ lte }`, `{ gt }`,
`{ gte }` or `{ between: [low, high] }`. Bounds compare unsigned integers only.

```ts
export type Condition<T> = internal.Condition<T>
```

### Equality

`Since 2.0.0` `Experimental`

A condition comparing for equality: the value itself, or a list of allowed values.

```ts
export type Equality<T> = internal.Equality<T>
```

### Period

`Since 2.0.0` `Experimental`

How long a limit's budget lasts before it starts again: `"hour"`, `"day"` (a UTC day), `"week"`, `"month"` (30
days), `"lifetime"` (never resets) or `{ seconds }`. Periods are aligned to the Unix epoch.

```ts
export type Period = internal.Period
```

### Policy

`Since 2.0.0` `Experimental`

Any policy.

```ts
export type Policy = internal.Policy
```

## Utility types

### ConditionOf

`Since 2.0.0` `Experimental`

The conditions an ABI parameter takes: equality for addresses, booleans and `bytesN`, any condition for unsigned
integers, conditions on the fields of a struct. Dynamic and signed parameters take none.

```ts
export type ConditionOf<parameter> = parameter extends {
  readonly type: "tuple"
  readonly components: infer components extends ReadonlyArray<AbiParameters.Parameter>
} ? ArgumentConditions<components> : parameter extends {
  readonly type: "address"
} ? Equality<`0x${string}`> : parameter extends {
  readonly type: "bool"
} ? Equality<boolean> : parameter extends {
  readonly type: `uint${string}`
} ? parameter extends {
  readonly type: `${string}]`
} ? never : Condition<bigint> : parameter extends {
  readonly type: `bytes${infer size}`
} ? size extends "" ? never : size extends `${string}]` ? never : Equality<`0x${string}`> : never
```

### ArgumentConditions

`Since 2.0.0` `Experimental`

The conditions a function's arguments take, by argument name; an argument left out may be anything.

```ts
export type ArgumentConditions<parameters extends ReadonlyArray<AbiParameters.Parameter>> = {
  readonly [parameter in parameters[number] as parameter["name"] extends `${infer name}` ? name extends "" ? never : name : never]?: ConditionOf<parameter>
}
```

### FunctionName

`Since 2.0.0` `Experimental`

The names `Policy.function` takes for `abi`: its functions' names, or a full signature (for an overloaded one);
any string for an ABI that isn't `const`.

```ts
export type FunctionName<abi> = abi extends Abi.Abi ? AbiFunction.ExtractNames<abi> | `${string}(${string})` : string
```

### ArgsOf

`Since 2.0.0` `Experimental`

The argument conditions of `functionName` in `abi`: typed from a `const` ABI, any object otherwise.

```ts
export type ArgsOf<abi, functionName extends string> = abi extends Abi.Abi ? functionName extends AbiFunction.ExtractNames<abi> ? ArgumentConditions<AbiFunction.FromAbi<abi, functionName>["inputs"]> : {
  readonly [name: string]: unknown
} : {
  readonly [name: string]: unknown
}
```

## Constructors

### function

`Since 2.0.0` `Experimental`

Allows calling one function of a contract, viem-style `{ address, abi, functionName }`, with conditions on its
arguments (`args`, inferred from the ABI) and on the value sent (`value`).

**Details**

Conditions apply to static arguments and to the fields of static structs: what `ArgPolicy` reads at a fixed
offset. An overloaded function is named by its signature, such as `"transfer(address,uint256)"`.

```ts
export declare const function: <const abi extends Abi.Abi | ReadonlyArray<unknown>, functionName extends FunctionName<abi>>(options: function_.Options<abi, functionName>) => internal.FunctionPolicy
```

```ts
import { Policy } from "@namera-ai/sdk"

const abi = [{
  type: "function",
  name: "swap",
  stateMutability: "nonpayable",
  inputs: [{ name: "recipient", type: "address" }, { name: "amountIn", type: "uint256" }],
  outputs: []
}] as const

const policy = Policy.function({
  address: "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD",
  abi,
  functionName: "swap",
  args: { recipient: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", amountIn: { lte: 50_000000n } }
})

policy.type // => "function"
```

#### `function.Options<abi, functionName>`

The contract, its ABI, the function, and conditions on its arguments and value.

| Name | Type | Description |
| --- | --- | --- |
| `address` | `` `0x${string}` `` |  |
| `abi` | `abi` |  |
| `functionName` | `functionName` |  |
| `args?` | `ArgsOf<abi, functionName> \| undefined` |  |
| `value?` | `Condition<bigint> \| undefined` |  |

### erc20Transfer

`Since 2.0.0` `Experimental`

Allows ERC-20 `transfer(to, amount)` of a token, with conditions on the recipient and the amount. With
`memo: true` it also allows TIP-20's `transferWithMemo(to, amount, memo)` (Tempo), under the same conditions and
with any memo; `Policy.spend` counts both.

```ts
export declare const erc20Transfer: (options: erc20Transfer.Options) => internal.Erc20TransferPolicy
```

```ts
import { Policy } from "@namera-ai/sdk"

const policy = Policy.erc20Transfer({
  token: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  to: ["0x70997970C51812dc3A010C7d01b50e0d17dc79C8"],
  amount: { lte: 50_000000n }
})

policy.type // => "erc20Transfer"
```

#### `erc20Transfer.Options`

The token, conditions on the recipient (`to`) and the `amount`, and whether TIP-20 `transferWithMemo` is
allowed too (`memo`).

| Name | Type | Description |
| --- | --- | --- |
| `token` | `` `0x${string}` `` |  |
| `to?` | ``Equality<`0x${string}`> \| undefined`` |  |
| `amount?` | `Condition<bigint> \| undefined` |  |
| `memo?` | `boolean \| undefined` |  |

### erc20Approve

`Since 2.0.0` `Experimental`

Allows ERC-20 `approve(spender, amount)` of a token, with conditions on the spender and the amount.

```ts
export declare const erc20Approve: (options: erc20Approve.Options) => internal.Erc20ApprovePolicy
```

#### `erc20Approve.Options`

The token, and conditions on the `spender` and the `amount`.

| Name | Type | Description |
| --- | --- | --- |
| `token` | `` `0x${string}` `` |  |
| `spender?` | ``Equality<`0x${string}`> \| undefined`` |  |
| `amount?` | `Condition<bigint> \| undefined` |  |

### nativeTransfer

`Since 2.0.0` `Experimental`

Allows sending native currency, without calldata, to the listed addresses, with a condition on the value.

```ts
export declare const nativeTransfer: (options: nativeTransfer.Options) => internal.NativeTransferPolicy
```

#### `nativeTransfer.Options`

The recipients, and a condition on the `value` sent.

| Name | Type | Description |
| --- | --- | --- |
| `to` | ``Equality<`0x${string}`>`` |  |
| `value?` | `Condition<bigint> \| undefined` |  |

### call

`Since 2.0.0` `Experimental`

Allows calling a function by its selector with any arguments. `Session.validate` warns: prefer `Policy.function`.

```ts
export declare const call: (options: call.Options) => internal.CallPolicy
```

#### `call.Options`

The contract, the 4-byte selector, and a condition on the value sent.

| Name | Type | Description |
| --- | --- | --- |
| `to` | `` `0x${string}` `` |  |
| `selector` | `` `0x${string}` `` |  |
| `value?` | `Condition<bigint> \| undefined` |  |

### anyCall

`Since 2.0.0` `Experimental`

Allows any call to any contract except the account's own infrastructure: the account itself, Smart Sessions, the
EntryPoint, and the validators, executors and hooks the account has installed (a call there could replace its
owner); those need an explicit policy. Needs `unsafe: true`; `Session.validate` warns.

**Details**

It also refuses any module lifecycle or hook function (`onInstall`, `onUninstall`, `preCheck`, `postCheck`), and
calldata ending in the account's address, which ERC-2771 contracts read as the account calling itself. A call whose
last argument is the account, such as a vault deposit with the account as `receiver`, needs an explicit policy.

```ts
export declare const anyCall: (options: {
  readonly unsafe: true
}) => internal.AnyCallPolicy
```

### spend

`Since 2.0.0` `Experimental`

Limits how much of an ERC-20 token the session may spend per period: transfers and approvals (an approval lets a
spender pull the tokens later, which the policy doesn't see).

**Details**

The amount requested counts, so fee-on-transfer and rebasing tokens count what was asked. A token may have one
limit per period, such as a daily budget and a lifetime one. Budgets cap at 2^208 − 1, so an unlimited approval
(`maxUint256`) never fits one and is refused: approve a finite amount.

With `usageKey` (32 non-zero bytes the owner chooses), the spending is shared by every session of the account
configured with the same key, per token and period: a renewed, rotated or second agent doesn't get a fresh budget.
Each session checks the shared spending against its own `amount`. A session's spend limits share one key or none
(`Session.validate` reports `CONFLICTING_LIMITS`). See `Policy.rateLimit` for how keys work.

```ts
export declare const spend: (options: spend.Options) => internal.SpendPolicy
```

#### `spend.Options`

The token, the most it may spend, per which period, and the usage key to share the spending under (32 bytes of
hex, not zero).

| Name | Type | Description |
| --- | --- | --- |
| `token` | `` `0x${string}` `` |  |
| `amount` | `bigint` |  |
| `period` | `Period` |  |
| `usageKey?` | `` `0x${string}` \| undefined `` |  |

### value

`Since 2.0.0` `Experimental`

Limits how much native currency the session may send per period, across all calls. With `usageKey`, the amount sent
is shared by every session of the account configured with the same key and period, as for `Policy.spend`.

```ts
export declare const value: (options: value.Options) => internal.ValuePolicy
```

#### `value.Options`

The most it may send, in wei, per which period, and the usage key to share it under.

| Name | Type | Description |
| --- | --- | --- |
| `amount` | `bigint` |  |
| `period` | `Period` |  |
| `usageKey?` | `` `0x${string}` \| undefined `` |  |

### rateLimit

`Since 2.0.0` `Experimental`

Limits how many user operations the session may send per period.

**Details**

With `usageKey` (32 non-zero bytes the owner chooses, such as `keccak256` of the agent's name), the count is shared by every
session of the account configured with the same key and period: a renewed agent (a new session and key, the same
policies) keeps the day's count instead of starting over. Each session still checks the shared count against its
own `count`. Only the owner sets a session's policies, so a session can't join a key, and the count is per account:
the same key on another account counts apart. Without a key, each session counts its own. An operation counts when
it is validated, so one whose execution fails still counts, under a key for every session sharing it.

```ts
export declare const rateLimit: (options: rateLimit.Options) => internal.RateLimitPolicy
```

#### `rateLimit.Options`

How many operations, per which period, and the usage key to share the count under (32 bytes of hex, not zero).

| Name | Type | Description |
| --- | --- | --- |
| `count` | `number` |  |
| `period` | `Period` |  |
| `usageKey?` | `` `0x${string}` \| undefined `` |  |

### gas

`Since 2.0.0` `Experimental`

Limits the gas the session may spend per period, counted at its worst case (`maxFeePerGas` × every gas limit),
sponsored operations included. Every session needs one (`Session.validate` reports `GAS_LIMIT_REQUIRED`): the agent
sets each operation's fees, and without a paymaster the account pays them.

**Details**

With `usageKey`, the gas is shared by every session of the account configured with the same key and period, as for
`Policy.rateLimit`: a renewal keeps the period's gas. Budgets with or without a key cap at 2^207 − 1 wei. An
operation with `maxFeePerGas` 0 (a bundler that charges the account nothing) counts nothing.

```ts
export declare const gas: (options: gas.Options) => internal.GasPolicy
```

#### `gas.Options`

The most it may cost, in wei, per which period, and the usage key to share the budget under (32 bytes of hex, not zero).

| Name | Type | Description |
| --- | --- | --- |
| `maxCost` | `bigint` |  |
| `period` | `Period` |  |
| `usageKey?` | `` `0x${string}` \| undefined `` |  |

### approvals

`Since 2.0.0` `Experimental`

Limits ERC-20 `approve` of the listed tokens, and Permit2 approvals of them, to the listed spenders and at most
`maxAmount` each: one cap for every token, or a cap per token (`{ [token]: amount }`) for tokens with different
decimals. Revoking (amount 0) is always allowed; `increaseAllowance` is refused, since repeated calls would add up
past the cap.

**Details**

It limits approvals other policies allow (`Policy.erc20Approve`, `Policy.call`, `Policy.anyCall`); it allows
nothing by itself; `Policy.spend` still counts the approvals it allows. List ERC-20 tokens only: an
ERC-721's `approve(spender, tokenId)` has the same selector.

```ts
export declare const approvals: (options: approvals.Options) => internal.ApprovalsPolicy
```

#### `approvals.Options`

The tokens, the spenders they may be approved to, and the most each approval may be for.

| Name | Type | Description |
| --- | --- | --- |
| `tokens` | ``ReadonlyArray<`0x${string}`>`` |  |
| `spenders` | ``ReadonlyArray<`0x${string}`>`` |  |
| `maxAmount` | ``bigint \| { readonly [token: `0x${string}`]: bigint }`` |  |

### signTypedData

`Since 2.0.0` `Experimental`

Allows signing EIP-712 typed data of one type for one app domain, through the account's ERC-1271 (ERC-7739
`TypedDataSign`), with conditions on the message's fields enforced on chain.

**Details**

The domain needs a `verifyingContract`. Field conditions apply to atomic fields (`address`, `uintN`, `bool`,
`bytesN`; `string` and `bytes` compare for equality, by hash). Session signatures always carry the typed data, so
`SignaturePolicy` reads the fields that were signed.

```ts
export declare const signTypedData: (options: signTypedData.Options) => internal.SignTypedDataPolicy
```

```ts
import { Policy } from "@namera-ai/sdk"

const policy = Policy.signTypedData({
  domain: { name: "USD Coin", version: "2", chainId: 8453, verifyingContract: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
  types: {
    Permit: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
      { name: "value", type: "uint256" },
      { name: "nonce", type: "uint256" },
      { name: "deadline", type: "uint256" }
    ]
  },
  primaryType: "Permit",
  message: { spender: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: { lte: 5_000000n } }
})

policy.primaryType // => "Permit"
```

#### `signTypedData.Options`

The app's EIP-712 domain, its types, the primary type it may sign, and conditions on the message's fields.

| Name | Type | Description |
| --- | --- | --- |
| `domain` | `internal.SignTypedDataPolicy["domain"]` |  |
| `types` | `internal.SignTypedDataPolicy["types"]` |  |
| `primaryType` | `string` |  |
| `message?` | `{ readonly [field: string]: unknown } \| undefined` |  |

### signMessage

`Since 2.0.0` `Experimental`

Signing personal messages. Smart Sessions supports only ERC-7739's `TypedDataSign`, so `Session.validate`
refuses a session with this policy (`SIGN_MESSAGE_UNSUPPORTED`).

```ts
export declare const signMessage: (options?: {
  readonly prefix?: string | undefined
}) => internal.SignMessagePolicy
```

### execution

`Since 2.0.0` `Experimental`

Checks every operation of the session with an execution policy: a contract implementing `IExecutionPolicy`,
run by SessionHook before and after the operation's calls.

**Details**

A session takes at most 8. It also needs `Policy.rateLimit` and `Policy.gas`, since an operation an execution
policy rejects is still included, and its gas paid.

```ts
export declare const execution: (options: execution.Options) => internal.ExecutionPolicy
```

#### `execution.Options`

The execution policy contract, and its configuration for this session.

| Name | Type | Description |
| --- | --- | --- |
| `address` | `` `0x${string}` `` |  |
| `initData` | `` `0x${string}` `` |  |

### custom

`Since 2.0.0` `Experimental`

Any policy contract implementing Smart Sessions' `IPolicy`: an action policy that allows calling `selector` on
`to` (`kind: "call"`), a user operation policy (`"limit"`), or an ERC-1271 policy (`"signature"`).

```ts
export declare const custom: (options: custom.Options) => internal.CustomPolicy
```

#### `custom.Options`

The policy contract, its configuration, its kind, and for a call policy the call it allows.

```ts
export type Options = {
  readonly kind: "call"
  readonly address: `0x${string}`
  readonly initData: `0x${string}`
  readonly to: `0x${string}`
  readonly selector: `0x${string}`
} | {
  readonly kind: "limit" | "signature"
  readonly address: `0x${string}`
  readonly initData: `0x${string}`
}
```
