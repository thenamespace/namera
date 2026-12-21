# Execution checks

Your contract checks the account before and after each operation.

Builder: `Policy.execution`

Some rules are about results, not inputs: "the account must still hold 1,000 USDC afterwards", "never lose more than
5% in one trade". An execution check is a contract that looks at the account before and after each operation and
rejects it if the rule is broken.

## When to use it

- A rule that depends on state: balances, positions, health factors.
- You've written, or use, a contract implementing `IExecutionPolicy`.

## Use it

```ts
// execution.ts
import { Policy } from "@namera-ai/sdk"
import { parseEther } from "viem"

const checker = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0" // your IExecutionPolicy contract

export const policies = [
  Policy.execution({ address: checker, initData: "0x" }),
  Policy.rateLimit({ count: 20, period: "hour" }), // required with execution checks
  Policy.gas({ maxCost: parseEther("0.01"), period: "day" }) // required with execution checks
]
```

## Options

| Option     | Type    | What it does                                        |
| ---------- | ------- | --------------------------------------------------- |
| `address`  | address | The execution policy contract.                      |
| `initData` | bytes   | Its configuration for this session.                 |

## How it's enforced

`SessionHook` calls each execution policy before and after the operation's calls. If any of them rejects, the
operation reverts.

## Good to know

- A session takes at most 8 execution policies.
- It also needs a [Rate limit](./rate-limit.md) and a [Gas limit](./gas.md): an operation an execution
  check rejects is still included on chain, and its gas paid.
