# Check call arguments

Restrict an AI agent's allowed calls by their arguments and value with Namera policy conditions, such as fixed recipients and capped amounts, checked on chain.

This guide restricts the arguments of an allowed call with conditions, which the session checks on chain for every
call.

`Policy` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- A session: [Define a session](./define-a-session.md).
- The contract's ABI, ideally as a `const` value so conditions are typed:
  [Allow specific calls](./allow-specific-calls.md).

## Write a condition

A **condition** (`Policy.Condition`) is one of these forms:

| Form                         | Passes when the value is              | Example                               |
| ---------------------------- | ------------------------------------- | ------------------------------------- |
| A value                      | equal to it                           | `merchant`                            |
| A list                       | one of the list                       | `[merchant, refunds]`                 |
| `{ lt }`, `{ lte }`          | less than, at most                    | `{ lte: parseUnits("50", 6) }`        |
| `{ gt }`, `{ gte }`          | more than, at least                   | `{ gt: 0n }`                          |
| `{ between: [low, high] }`   | from `low` to `high`, both included   | `{ between: [1n, 100n] }`             |

`Policy.Equality` is the first two forms only. Bounds compare unsigned integers only, so addresses, booleans and
`bytesN` take a value or a list.

## Put conditions on arguments

`args` maps argument names to conditions. This session lets the agent swap at most 50 USDC for WETH on Uniswap's
SwapRouter02, at two fee tiers, with the account as the recipient.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

import { account } from "./account.ts" // the owner's account, as in "Create an account"

const router = "0x94cC0AaC535CCDB3C01d6787D6413C739ae12bc4" // Uniswap SwapRouter02 on Base Sepolia
const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const WETH = "0x4200000000000000000000000000000000000006"

const routerAbi = [{
  type: "function",
  name: "exactInputSingle",
  stateMutability: "payable",
  inputs: [{
    name: "params",
    type: "tuple",
    components: [
      { name: "tokenIn", type: "address" },
      { name: "tokenOut", type: "address" },
      { name: "fee", type: "uint24" },
      { name: "recipient", type: "address" },
      { name: "amountIn", type: "uint256" },
      { name: "amountOutMinimum", type: "uint256" },
      { name: "sqrtPriceLimitX96", type: "uint160" }
    ]
  }],
  outputs: [{ name: "amountOut", type: "uint256" }]
}] as const

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.function({
      address: router,
      abi: routerAbi,
      functionName: "exactInputSingle",
      args: {
        params: {
          tokenIn: USDC,
          tokenOut: WETH,
          fee: [500n, 3000n],
          recipient: account.address,
          amountIn: { lte: parseUnits("50", 6) },
          amountOutMinimum: { gt: 0n }
        }
      },
      value: 0n
    }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Session.validate(session).ok // => true
```

`params` is a struct, so its condition is an object of conditions on its fields. A field left out, here
`sqrtPriceLimitX96`, may be anything.

`value: 0n` is a condition on the native value sent with the call. `exactInputSingle` is `payable`, and without the
condition the call could carry any value.

The swap also needs a USDC approval to the router. See [Allow token approvals](./allow-token-approvals.md).

## Which arguments take conditions

The session checks each condition on chain by reading one 32-byte word at a fixed place in the calldata. Only
arguments with a fixed place, called static arguments, can take one.

| Argument type                         | Takes                                       |
| ------------------------------------- | ------------------------------------------- |
| `address`, `bool`, `bytes1` to `bytes32` | `Equality`: a value or a list            |
| `uint8` to `uint256`                  | `Condition`: any form                       |
| A struct of static fields             | An object of conditions on its fields       |
| `string`, `bytes`, `T[]`, a struct with any of them | None (`DYNAMIC_ARG_CONDITION`)  |
| `T[n]`, `int8` to `int256`            | None (`UNSUPPORTED_CONDITION`)              |

Values must fit the type: a condition on a `uint24` takes 0 to 2^24 − 1. Addresses compare without regard to case.

With a `const` ABI, `args` is typed with these rules, so a condition an argument can't take is a type error. With an
ABI that isn't `const`, `Session.from` checks the same rules when it runs.

A lower bound (`gt`, `gte`, `between`) on an integer narrower than 256 bits also gets an upper bound at the type's
maximum. The SDK adds it, so a word with bits past the type's width can't pass the bound.

## Arguments left out

An argument left out of `args` may be anything. `Session.validate` warns about the ones that matter most:

- `UNRESTRICTED_ADDRESS_ARG` for an `address` argument.
- `UNRESTRICTED_AMOUNT_ARG` for an unsigned integer named like an amount: `amount`, `value`, `wad`, `shares`, `assets`,
  `qty` or `quantity`.

The warnings cover struct fields too. A warning doesn't stop a grant, but each one is a way the agent can send funds
somewhere you didn't choose.

> **An unconditioned recipient lets the agent pay anyone**
>
> **A call with no condition on its recipient can send funds to any address the agent picks.** Give every `address`
> argument that receives funds, such as `to`, `recipient` or `receiver`, a value or a list.

## The call's value

`Policy.function`, `Policy.call` and `Policy.nativeTransfer` take `value`, a condition on the native value sent with
the call, in wei. It takes any form: `0n`, `{ lte: parseEther("0.01") }` or a list.

To cap the native value sent across all calls per period, add `Policy.value`. See
[Send native value](./send-native-value.md).

## Troubleshooting

### `ArgumentRejected`

The agent called an allowed function with an argument or value its conditions reject (`policy: "arguments"`). Change
the call's arguments to what the session allows. `Session.describe` lists each condition.

### `DYNAMIC_ARG_CONDITION`

`Session.from` refuses a condition on a `string`, `bytes`, dynamic array or a struct containing one. Remove the
condition, and restrict the call another way, such as a fixed target or an
[execution policy](./write-a-custom-policy.md).

### `UNSUPPORTED_CONDITION`

The argument is a signed integer or a fixed-size array, which conditions can't compare. Remove the condition.

### `INVALID_CONDITION`

The condition doesn't fit the argument: a bound on an address, an empty list, a value out of the type's range, or
`between` with `low` greater than `high`.

### `UNKNOWN_ARGUMENT`

`args` names an argument or struct field the function doesn't have. Check the names in the ABI.

## Next steps

- [Limit spending](./limit-spending.md)
- [Allow token approvals](./allow-token-approvals.md)
- [Check calls before sending](./check-calls-before-sending.md)
