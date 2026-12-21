# Pay with tokens

Send one ERC-20 token to the recipients and amounts you allow.

Builder: `Policy.erc20Transfer`

The agent may pay with one token, such as USDC. You decide who it may pay and how much each payment may be. A
checkout agent might pay one merchant at most 50 USDC per transfer, and nobody else.

## When to use it

- Payments, payouts, tipping, subscriptions: anything that sends a token with `transfer(to, amount)`.
- Pair it with a [Spending limit](./spend.md) for a daily or weekly budget on top of the per-transfer cap.

## Use it

```ts
// pay-merchant.ts
import { Policy } from "@namera-ai/sdk"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC on Base Sepolia
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

export const pay = Policy.erc20Transfer({
  token: USDC,
  to: merchant, // or a list: [merchantA, merchantB]
  amount: { lte: 50_000000n } // at most 50 USDC per transfer
})
```

## Options

| Option   | Type                  | What it does                                               |
| -------- | --------------------- | ---------------------------------------------------------- |
| `token`  | address               | The ERC-20 token it may transfer.                          |
| `to`     | address or list       | Optional. Who it may pay; left out, anyone.                |
| `amount` | condition             | Optional. A condition on each transfer's amount.           |

A **condition** is the value itself (equal to), a list (one of), or one bound: `{ lt }`, `{ lte }`, `{ gt }`,
`{ gte }` or `{ between: [low, high] }`. Bounds compare unsigned integers only.

## How it's enforced

The session allows `transfer` on the token's contract. With a recipient or amount condition, `ArgPolicy` checks the
call's arguments before it runs; without one, `AllowPolicy` allows any transfer of that token.

## Good to know

- The cap is per transfer. To cap the total, add [Spending limit](./spend.md): it counts every transfer and
  approval of the token in the session.
- Amounts are in the token's smallest unit: USDC has 6 decimals, so 50 USDC is `50_000000n`.
- It covers `transfer` only, not `transferFrom`.
