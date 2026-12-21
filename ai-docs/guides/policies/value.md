# Native spending limit

How much ETH the agent may send per period, across all calls.

Builder: `Policy.value`

A budget in ETH (or the chain's own currency). Whatever the agent does, plain sends or calls that carry value, it may
send at most this much per period.

## When to use it

- Any session that sends native currency: [Send ETH](./native-transfer.md), or contract calls with a
  `value`.
- The native-currency counterpart of [Spending limit](./spend.md).

## Use it

```ts
// eth-budget.ts
import { Policy } from "@namera-ai/sdk"
import { parseEther } from "viem"

export const ethBudget = Policy.value({ amount: parseEther("0.1"), period: "week" }) // 0.1 ETH a week
```

## Options

| Option     | Type    | What it does                                                  |
| ---------- | ------- | ------------------------------------------------------------- |
| `amount`   | bigint  | The most it may send per period, in wei.                      |
| `period`   | period  | How long the budget lasts before it resets.                   |
| `usageKey` | bytes32 | Optional. Shares the budget with other sessions; see below.   |

A **period** is how long a budget lasts before it starts again: `"hour"`, `"day"` (a UTC day), `"week"`, `"month"`
(30 days), `"lifetime"` (never resets) or `{ seconds }`. Periods are aligned to the Unix epoch, so a daily budget
resets at midnight UTC, not 24 hours after the first operation.

## How it's enforced

`ValuePolicy` runs on every operation, adds up the value of each call in it, and rejects the operation if the period's
budget would go over.

## Sharing a budget across sessions

With `usageKey` (32 non-zero bytes you choose, such as the `keccak256` of the agent's name), the budget is shared by
every session of the account configured with the same key and period. A renewed, rotated or second agent then keeps
the period's usage instead of starting fresh. Each session still checks the shared usage against its own limit.

Only the owner sets a session's policies, so an agent can't join a key on its own, and usage is per account: the same
key on another account counts apart.

## Good to know

- It counts value across all calls, whatever the target.
- Gas isn't value: cap it with [Gas limit](./gas.md).
