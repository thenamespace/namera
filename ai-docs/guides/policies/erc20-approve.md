# Approve a spender

Approve one token to the spenders and amounts you allow.

Builder: `Policy.erc20Approve`

Many apps need permission to pull tokens from your account before they can act, such as a DEX that swaps your USDC.
That permission is an approval. This policy lets the agent grant it, but only to the apps you name and only for
amounts you accept.

## When to use it

- The agent trades, deposits or pays through a contract that pulls tokens with `transferFrom`.
- You want approvals to a known router or vault only, never to an address the agent picks.

## Use it

```ts
// approve-router.ts
import { Policy } from "@namera-ai/sdk"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const router = "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD"

export const approve = Policy.erc20Approve({
  token: USDC,
  spender: router,
  amount: { lte: 100_000000n } // at most 100 USDC per approval
})
```

## Options

| Option    | Type            | What it does                                          |
| --------- | --------------- | ----------------------------------------------------- |
| `token`   | address         | The ERC-20 token it may approve.                      |
| `spender` | address or list | Optional. Who it may approve; left out, anyone.       |
| `amount`  | condition       | Optional. A condition on each approval's amount.      |

A **condition** is the value itself (equal to), a list (one of), or one bound: `{ lt }`, `{ lte }`, `{ gt }`,
`{ gte }` or `{ between: [low, high] }`. Bounds compare unsigned integers only.

## How it's enforced

The session allows `approve` on the token's contract. With a spender or amount condition, `ArgPolicy` checks the
arguments before the call runs.

## Good to know

- An approval lets the spender pull tokens later, where no policy sees it. [Spending limit](./spend.md) counts
  approvals as spending for exactly that reason.
- For one cap across many tokens and spenders, and Permit2 approvals, use [Approval cap](./approvals.md).
- An unlimited approval (`maxUint256`) never fits a spending budget, so approve a finite amount.
