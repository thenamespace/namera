# Spending limit

How much of a token the agent may spend per day, week or ever.

Builder: `Policy.spend`

A budget. The agent may spend up to, say, 200 USDC a day, however it spends it: paying someone, or approving an app
to take tokens. Once the day's budget is gone, every spending operation fails until the next day starts.

## When to use it

- Almost every session that touches a token. Call policies say *what* the agent may do; this says *how much*.
- A daily budget and a lifetime cap together: a token may have one limit per period.

## Use it

```ts
// budget.ts
import { Policy } from "@namera-ai/sdk"
import { parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

export const budget = [
  Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" }), // 200 USDC a day
  Policy.spend({ token: USDC, amount: parseUnits("2000", 6), period: "lifetime" }) // 2,000 USDC in total
]
```

## Options

| Option     | Type    | What it does                                                    |
| ---------- | ------- | --------------------------------------------------------------- |
| `token`    | address | The ERC-20 token the budget is in.                              |
| `amount`   | bigint  | The most it may spend per period, in the token's smallest unit. |
| `period`   | period  | How long the budget lasts before it resets.                     |
| `usageKey` | bytes32 | Optional. Shares the spending with other sessions; see below.   |

A **period** is how long a budget lasts before it starts again: `"hour"`, `"day"` (a UTC day), `"week"`, `"month"`
(30 days), `"lifetime"` (never resets) or `{ seconds }`. Periods are aligned to the Unix epoch, so a daily budget
resets at midnight UTC, not 24 hours after the first operation.

## How it's enforced

`SpendPolicy` runs on every operation the agent sends. It reads each token transfer and approval in the operation,
adds the amounts to the period's spending, and rejects the operation if any budget would go over.

## Sharing a budget across sessions

With `usageKey` (32 non-zero bytes you choose, such as the `keccak256` of the agent's name), the budget is shared by
every session of the account configured with the same key and period. A renewed, rotated or second agent then keeps
the period's usage instead of starting fresh. Each session still checks the shared usage against its own limit.

Only the owner sets a session's policies, so an agent can't join a key on its own, and usage is per account: the same
key on another account counts apart.

## Good to know

- Approvals count, because an approval lets a spender pull the tokens later, where the policy can't see it.
- The amount requested counts, so fee-on-transfer and rebasing tokens count what was asked.
- Budgets cap at 2^208 − 1, so an unlimited approval (`maxUint256`) never fits and is refused: approve a finite amount.
- A session's spending limits share one usage key or none; `Session.validate` reports `CONFLICTING_LIMITS` otherwise.
