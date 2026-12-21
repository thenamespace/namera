# Approval cap

Holds every approval to listed spenders and a maximum amount.

Builder: `Policy.approvals`

A guard on approvals. Whatever lets the agent approve tokens, this makes sure it only approves the apps you trust and
never for more than you set. Taking an approval back (approving zero) is always allowed.

## When to use it

- The agent approves several tokens, or uses Permit2.
- You allow broad calls, such as [Call anything](./any-call.md), but still want approvals held to known spenders.

It allows nothing by itself: another policy must allow the approval, and this one limits it.

## Use it

```ts
// approvals.ts
import { Policy } from "@namera-ai/sdk"
import { parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const WETH = "0x4200000000000000000000000000000000000006"
const router = "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD"

export const approvals = Policy.approvals({
  tokens: [USDC, WETH],
  spenders: [router],
  // A cap per token, since USDC has 6 decimals and WETH 18.
  maxAmount: { [USDC]: parseUnits("100", 6), [WETH]: parseUnits("0.05", 18) }
})
```

## Options

| Option      | Type                      | What it does                                                |
| ----------- | ------------------------- | ----------------------------------------------------------- |
| `tokens`    | address list              | The ERC-20 tokens it covers.                                |
| `spenders`  | address list              | Who they may be approved to.                                |
| `maxAmount` | bigint or per-token caps  | The most each approval may be for: one cap, or one per token. |

## How it's enforced

`ApprovalPolicy` checks every `approve` of the listed tokens, and Permit2 approvals of them, before the call runs.

## Good to know

- `increaseAllowance` is refused: repeated calls would add up past the cap.
- [Spending limit](./spend.md) still counts the approvals it allows.
- List ERC-20 tokens only: an ERC-721's `approve(spender, tokenId)` has the same selector.
