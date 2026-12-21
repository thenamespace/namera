# Cap gas

Cap what an AI agent's operations may cost in gas per period with Namera's Policy.gas, the limit every session needs, counted at each operation's worst case.

This guide caps the gas an agent's operations may cost per period with `Policy.gas`.

`Policy` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- A session: [Define a session](./define-a-session.md).

## Why every session needs one

The agent sets each operation's gas limits and fees. Without a paymaster, the account pays them to whoever bundles
the operation. A session without `Policy.gas` is refused by `Session.validate` with `GAS_LIMIT_REQUIRED`.

> **Fees are paid from the account**
>
> **An agent with no gas budget could set fees high enough to drain the account's native balance.** Every session
> needs one `Policy.gas`, sized to the operations the agent sends.

## Size the budget

The policy counts each operation at its worst case: `maxFeePerGas` times every gas limit the operation sets. That is
its verification, call and pre-verification gas, and a paymaster's verification and post-operation gas when it has
one.

```ts
// budget.ts
import { parseGwei } from "viem"

const gasLimits = 600_000n // verification, call and pre-verification gas of one operation
const maxFeePerGas = parseGwei("0.5")

const perOperation = gasLimits * maxFeePerGas // => 300000000000000n (0.0003 ETH)
export const daily = perOperation * 50n // => 15000000000000000n (0.015 ETH)
```

An operation's real cost is lower than its worst case, but validation can't know the real cost yet. Size the budget
from the limits and fees your bundler sets, not from what operations end up costing.

## Add the gas limit

`Policy.gas` takes the most the session's operations may cost per period, in wei.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseUnits } from "viem"

import { daily } from "./budget.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC on Base Sepolia

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", amount: { lte: parseUnits("50", 6) } }),
    Policy.gas({ maxCost: daily, period: "day" })
  ]
})

Session.describe(session)[3] // => "May use at most 0.015 native of gas per day (UTC), sponsored operations included."
```

The agent's operations may cost at most 0.015 ETH, counted at their worst case, per UTC day. An operation that
doesn't fit what is left fails with `GasLimitExceeded`.

`period` takes the same values as every limit. See [Limit spending](./limit-spending.md#choose-a-period) for
how periods align and reset.

A session takes one `Policy.gas`. A second one is refused with `CONFLICTING_LIMITS`.

## What counts

- **Sponsored operations count.** The budget limits what the session may consume, whoever pays. A session with
  `sponsored: true` still needs one.
- **An operation with `maxFeePerGas` 0 counts nothing.** A bundler that charges the account nothing sets it, and the
  account pays nothing either.
- **A failed operation counts.** It is charged during validation, and it is still included and paid for.

Budgets cap at 2^207 − 1 wei.

`Grant.check` doesn't charge the gas budget, because an operation's gas limits aren't known before it is prepared.
The agent's account checks the gas budget before it signs each operation.

## Share the budget across sessions

With `usageKey`, the gas is shared by every session of the account configured with the same key and period. A
renewed agent keeps the period's gas instead of starting over.

```ts
// shared.ts
import { Policy } from "@namera-ai/sdk"
import { keccak256, parseEther, toHex } from "viem"

export const gas = Policy.gas({ maxCost: parseEther("0.015"), period: "day", usageKey: keccak256(toHex("checkout-agent")) })
```

See [Limit how often](./limit-how-often.md#share-the-count-across-sessions) for how usage keys work.

## Options

| Option     | Type                | Meaning                                                                |
| ---------- | ------------------- | ---------------------------------------------------------------------- |
| `maxCost`  | `bigint`            | The most the operations may cost per period, in wei.                   |
| `period`   | `Period`            | `"hour"`, `"day"`, `"week"`, `"month"`, `"lifetime"` or `{ seconds }`. |
| `usageKey` | `` `0x${string}` `` | Optional. 32 bytes, not zero, to share the budget across sessions.     |

See [`Policy.gas`](../../reference/policy.md#gas) and the [GasPolicy contract](https://namera.ai/docs/contracts/gas-policy).

## Troubleshooting

### `GasLimitExceeded`

The operation's worst-case cost is more than the budget has left this period. The error gives `attempted`,
`remaining` and `resetsAt`, in seconds. Lower the operation's gas limits or fees, or wait for the budget to reset.

### `GAS_LIMIT_REQUIRED`

`Session.validate` refuses a session without `Policy.gas`. Add one.

### Every operation fails the gas limit

The budget is smaller than one operation's worst case. Compute the worst case from the gas limits and `maxFeePerGas`
your bundler returns, and raise `maxCost` in a new grant.

## Next steps

- [Limit how often](./limit-how-often.md)
- [Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md)
- [Choose a bundler](./choose-a-bundler.md)
