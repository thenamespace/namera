# Allow specific calls

Allow an AI agent's Namera session to call only chosen contract functions with Policy.function, Policy.erc20Transfer or Policy.call, deny by default.

This guide allows the calls a session's agent may make, from one function of one contract to any call.

`Policy` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- A session to add the calls to: [Define a session](./define-a-session.md).
- The address and ABI of each contract the agent calls.

A session is deny by default: the agent may only make the calls a call policy allows. Every call of an operation is
checked, including each call of a batch. A call no policy allows fails with `CallNotAllowed`.

## Allow one function

`Policy.function` takes a contract viem-style, `{ address, abi, functionName }`, and conditions on the arguments
(`args`) and on the native value sent (`value`).

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { erc4626Abi, parseEther, parseUnits } from "viem"

import { account } from "./account.ts" // the owner's account, as in "Create an account"

const vault = "0xd6384bb287C7538ae0BFC918064259d026d16313" // an ERC-4626 USDC vault

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.function({
      address: vault,
      abi: erc4626Abi,
      functionName: "deposit",
      args: { assets: { lte: parseUnits("100", 6) }, receiver: account.address }
    }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Session.validate(session).ok // => true
```

The agent may call `deposit` on the vault, for at most 100 USDC each time, with the account as the receiver. Any
other function of the vault fails.

With a `const` ABI, such as viem's `erc4626Abi`, `functionName` and `args` are typed: a misspelled function or
argument is a type error. An argument left out of `args` may be anything. See
[Check call arguments](./check-call-arguments.md) for every kind of condition.

An overloaded function is named by its signature, such as `"safeTransferFrom(address,address,uint256)"`. A bare name
that matches several functions fails with `AMBIGUOUS_FUNCTION`.

## Allow ERC-20 transfers

`Policy.erc20Transfer` allows `transfer(to, amount)` on one token, with conditions on the recipient and the amount.

```ts
// transfer.ts
import { Policy } from "@namera-ai/sdk"
import { parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC on Base Sepolia

export const payMerchants = Policy.erc20Transfer({
  token: USDC,
  to: ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc"],
  amount: { lte: parseUnits("50", 6) }
})
```

`to` takes one address or a list. `amount` takes a value, a list or a bound, such as `{ lte }`. Without `to`, the
agent may pay anyone, and `Session.validate` warns with `UNRESTRICTED_ADDRESS_ARG`.

A transfer policy caps each transfer, not their total. Add [`Policy.spend`](./limit-spending.md) to cap what
the agent spends per period.

To allow `approve`, see [Allow token approvals](./allow-token-approvals.md). To send native currency, see
[Send native value](./send-native-value.md).

## Allow a function by selector

`Policy.call` allows one function by its 4-byte selector, with any arguments. Use it when you don't have the ABI.

```ts
// call.ts
import { Policy } from "@namera-ai/sdk"
import { toFunctionSelector } from "viem"

export const claim = Policy.call({
  to: "0xd6384bb287C7538ae0BFC918064259d026d16313",
  selector: toFunctionSelector("claim()")
})
```

`Session.validate` warns with `RAW_CALL_POLICY`, because no argument is checked. Prefer `Policy.function` whenever
the function takes arguments.

`to`, `selector` and an optional `value` condition are the only options.

## Allow any call

`Policy.anyCall` allows any call to any contract, with any arguments. It needs `unsafe: true`, and
`Session.validate` warns with `ANY_CALL`.

```ts
// any-call.ts
import { Policy } from "@namera-ai/sdk"

export const anything = Policy.anyCall({ unsafe: true })
```

It still refuses the account's own infrastructure, since a call there could replace its owner: the account itself,
Smart Sessions, the EntryPoint, and the validators, executors and hooks installed on the account. Those need an
explicit policy.

It also refuses module lifecycle and hook functions (`onInstall`, `onUninstall`, `preCheck`, `postCheck`), and
calldata ending in the account's address, which ERC-2771 contracts read as the account calling itself. A call whose
last argument is the account, such as the vault deposit in step 1, needs an explicit policy.

> **Policy.anyCall lets the agent move everything**
>
> **An agent with `Policy.anyCall` can transfer, approve or swap every token the account holds.** Pair it with
> `Policy.spend`, `Policy.value` and `Policy.approvals`, keep the session short, and don't use it on an account with
> modules that Kernel doesn't report as installed.

## One policy per call

A call is identified by its contract and function. Two policies on the same call are refused with
`OVERLAPPING_CALLS`: put every condition on that call in one policy.

```ts
// overlap.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { erc20Abi, parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65" }),
    Policy.function({ address: USDC, abi: erc20Abi, functionName: "transfer", args: { amount: { lte: parseUnits("5", 6) } } }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Session.validate(session).problems.map((problem) => problem.code) // => ["OVERLAPPING_CALLS"]
```

Both policies allow `transfer` on USDC. One `Policy.erc20Transfer` with both `to` and `amount` is the fix.

A call policy without a `value` condition lets the call carry any native value. See
[Send native value](./send-native-value.md).

## Options

| Builder                  | Options                                                     |
| ------------------------ | ----------------------------------------------------------- |
| `Policy.function`        | `address`, `abi`, `functionName`, `args?`, `value?`         |
| `Policy.erc20Transfer`   | `token`, `to?`, `amount?`                                   |
| `Policy.call`            | `to`, `selector`, `value?`                                  |
| `Policy.anyCall`         | `unsafe: true`                                              |

See the [Policy reference](../../reference/policy.md) for every type.

## Troubleshooting

### `CallNotAllowed`

The agent called a contract and function no policy allows. The error names the call's index, `to` and `selector`. Add
a policy for that call with `Grant.update`, or in a new grant.

### `UNKNOWN_FUNCTION` or `AMBIGUOUS_FUNCTION`

`Session.from` couldn't find `functionName` in the ABI, or found several functions with that name. Check the ABI, or
name an overloaded function by its signature.

### `FORBIDDEN_TARGET`

The policy names a target no session may call: the zero address, Smart Sessions, SessionHook or one of the session's
execution policies.

### `OVERLAPPING_CALLS`

Two policies allow the same function on the same contract. Merge their conditions into one policy.

## Next steps

- [Check call arguments](./check-call-arguments.md)
- [Limit spending](./limit-spending.md)
- [Check calls before sending](./check-calls-before-sending.md)
