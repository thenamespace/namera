# Rate limit

How many operations the agent may send per period.

Builder: `Policy.rateLimit`

A speed limit. The agent may act, say, 20 times an hour. If it loops, gets confused or is attacked, it stops at 20
instead of draining your budget a few cents at a time.

## When to use it

- Every session that runs unattended. It's cheap insurance against a stuck loop.
- Required alongside [Execution checks](./execution.md), since an operation they reject still counts and pays gas.

## Use it

```ts
// rate.ts
import { Policy } from "@namera-ai/sdk"

export const rate = Policy.rateLimit({ count: 20, period: "hour" })
```

## Options

| Option     | Type    | What it does                                                 |
| ---------- | ------- | ------------------------------------------------------------ |
| `count`    | number  | How many operations it may send per period.                  |
| `period`   | period  | How long the count lasts before it resets.                   |
| `usageKey` | bytes32 | Optional. Shares the count with other sessions; see below.   |

A **period** is how long a budget lasts before it starts again: `"hour"`, `"day"` (a UTC day), `"week"`, `"month"`
(30 days), `"lifetime"` (never resets) or `{ seconds }`. Periods are aligned to the Unix epoch, so a daily budget
resets at midnight UTC, not 24 hours after the first operation.

## How it's enforced

`RateLimitPolicy` counts each user operation the session sends and rejects the one that would go over the period's
count.

## Sharing a budget across sessions

With `usageKey` (32 non-zero bytes you choose, such as the `keccak256` of the agent's name), the budget is shared by
every session of the account configured with the same key and period. A renewed, rotated or second agent then keeps
the period's usage instead of starting fresh. Each session still checks the shared usage against its own limit.

Only the owner sets a session's policies, so an agent can't join a key on its own, and usage is per account: the same
key on another account counts apart.

## Good to know

- An operation counts when it is validated, so one whose execution fails still counts, under a key for every session
  sharing it.
- An operation is one user operation, however many calls it batches.
