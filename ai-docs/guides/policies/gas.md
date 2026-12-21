# Gas limit

What the agent may spend on gas per period. Every session needs one.

Builder: `Policy.gas`

The agent sets the fees on every operation it sends, and without a paymaster your account pays them. This caps that
cost, for example at 0.01 ETH a day, so an agent can't burn your balance on fees.

## When to use it

Always: `Session.validate` reports `GAS_LIMIT_REQUIRED` for a session without one.

## Use it

```ts
// gas.ts
import { Policy } from "@namera-ai/sdk"
import { parseEther } from "viem"

export const gas = Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
```

## Options

| Option     | Type    | What it does                                                 |
| ---------- | ------- | ------------------------------------------------------------ |
| `maxCost`  | bigint  | The most it may cost per period, in wei.                     |
| `period`   | period  | How long the budget lasts before it resets.                  |
| `usageKey` | bytes32 | Optional. Shares the budget with other sessions; see below.  |

A **period** is how long a budget lasts before it starts again: `"hour"`, `"day"` (a UTC day), `"week"`, `"month"`
(30 days), `"lifetime"` (never resets) or `{ seconds }`. Periods are aligned to the Unix epoch, so a daily budget
resets at midnight UTC, not 24 hours after the first operation.

## How it's enforced

`GasPolicy` prices each operation at its worst case, `maxFeePerGas` times every gas limit in it, and rejects the
operation if the period's budget would go over. Sponsored operations count too.

## Sharing a budget across sessions

With `usageKey` (32 non-zero bytes you choose, such as the `keccak256` of the agent's name), the budget is shared by
every session of the account configured with the same key and period. A renewed, rotated or second agent then keeps
the period's usage instead of starting fresh. Each session still checks the shared usage against its own limit.

Only the owner sets a session's policies, so an agent can't join a key on its own, and usage is per account: the same
key on another account counts apart.

## Good to know

- The worst case usually costs more than the gas actually used, so leave headroom.
- An operation with `maxFeePerGas` 0 (a bundler that charges the account nothing) counts nothing.
- Budgets cap at 2^207 − 1 wei.
