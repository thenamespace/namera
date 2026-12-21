# Call one function

One function of one contract, with rules on its arguments.

Builder: `Policy.function`

The agent may use one button of one app, and only the way you allow. Say a trading app has a `swap` function: you
can let the agent swap, but only into your own wallet and only up to 50 USDC at a time. Anything else on that contract
stays off limits.

## When to use it

- Your agent works with a specific contract: a DEX router, a vault, a game, your own app.
- You want rules on what it passes in, not just whether it may call: a fixed recipient, a maximum amount, one of a
  few pools.

If the call is a plain ERC-20 transfer or approval, [Pay with tokens](./erc20-transfer.md) and
[Approve a spender](./erc20-approve.md) say the same thing with less code.

## Use it

Pass the contract the way viem does: `address`, `abi` and `functionName`. With a `const` ABI, `args` is typed from the
function's inputs, so a misspelled argument or a condition of the wrong type fails to compile.

```ts
// swap-policy.ts
import { Policy } from "@namera-ai/sdk"

const abi = [{
  type: "function",
  name: "swap",
  stateMutability: "nonpayable",
  inputs: [{ name: "recipient", type: "address" }, { name: "amountIn", type: "uint256" }],
  outputs: []
}] as const

export const swap = Policy.function({
  address: "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD",
  abi,
  functionName: "swap",
  args: {
    recipient: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", // only into this wallet
    amountIn: { lte: 50_000000n } // at most 50 USDC per swap
  }
})
```

## Options

| Option         | Type                           | What it does                                                    |
| -------------- | ------------------------------ | --------------------------------------------------------------- |
| `address`      | address                        | The contract the agent may call.                                |
| `abi`          | ABI                            | The contract's ABI, or just the function's entry.               |
| `functionName` | string                         | The function's name, or its full signature when it's overloaded. |
| `args`         | conditions, by argument name   | Optional. An argument left out may be anything.                 |
| `value`        | condition                      | Optional. A condition on the native currency sent with the call. |

A **condition** is the value itself (equal to), a list (one of), or one bound: `{ lt }`, `{ lte }`, `{ gt }`,
`{ gte }` or `{ between: [low, high] }`. Bounds compare unsigned integers only.

Addresses, booleans and `bytesN` take equality conditions; unsigned integers take any condition; the fields of a
struct take conditions of their own.

## How it's enforced

The session gets one action for this contract and function. When it has conditions, `ArgPolicy` reads each argument
from the calldata at its fixed offset and checks it before the call runs. Without conditions, `AllowPolicy` simply
allows the call.

## Good to know

- Conditions apply to static arguments and to fields of static structs. Dynamic arguments (`string`, `bytes`, arrays)
  and signed integers take none.
- An overloaded function is named by its signature, such as `"transfer(address,uint256)"`.
- Several policies on the same contract and function all apply: every one must pass.
