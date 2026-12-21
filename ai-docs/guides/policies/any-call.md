# Call anything

Any contract except your account's own machinery. Limits still apply.

Builder: `Policy.anyCall`

The agent may call anything, like a regular wallet, except the parts of your account that could hand it control:
the account itself, its session system and its installed modules. Budgets, rate limits and gas limits still apply.

## When to use it

- A general-purpose agent you trust, on a test network or with a small, capped budget.
- Exploring what an agent needs before you write the narrow policies it actually uses.

It needs `unsafe: true`, and `Session.validate` warns: most sessions should list what they allow.

## Use it

```ts
// any-call.ts
import { Policy } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

export const policies = [
  Policy.anyCall({ unsafe: true }),
  Policy.spend({ token: USDC, amount: parseUnits("20", 6), period: "day" }), // still capped
  Policy.gas({ maxCost: parseEther("0.005"), period: "day" })
]
```

## Options

| Option   | Type   | What it does                               |
| -------- | ------ | ------------------------------------------ |
| `unsafe` | `true` | Required: a deliberate opt-in.             |

## How it's enforced

The session gets a fallback action allowed by `AllowPolicy`. It refuses calls to the account itself, Smart Sessions,
the EntryPoint, and the validators, executors and hooks the account has installed: a call there could replace its
owner. Those need an explicit policy.

## Good to know

- It also refuses module lifecycle and hook functions (`onInstall`, `onUninstall`, `preCheck`, `postCheck`).
- It refuses calldata ending in the account's address, which ERC-2771 contracts read as the account calling itself.
  A call whose last argument is the account, such as a vault deposit to the account, needs an explicit policy.
- With [Approval cap](./approvals.md) in the same session, approvals still go through its checks.
