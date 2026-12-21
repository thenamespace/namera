# Your own policy

Plug in any Smart Sessions policy contract for a rule of your own.

Builder: `Policy.custom`

If none of the built-in rules fits, you can write your own as a contract and add it to a session. Namera installs it
like any other policy, and your account enforces it the same way.

## When to use it

- A rule specific to your product: an allowlist kept on chain, a price check against an oracle, a business rule.
- Reusing a policy contract written for Smart Sessions elsewhere.

## Use it

A custom policy is one of three kinds:

```ts
// custom.ts
import { Policy } from "@namera-ai/sdk"

const myPolicy = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"

// Allows one call, checked by your contract.
export const call = Policy.custom({
  kind: "call",
  address: myPolicy,
  initData: "0x",
  to: "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD",
  selector: "0x4e71d92d"
})

// Checks every user operation.
export const limit = Policy.custom({ kind: "limit", address: myPolicy, initData: "0x" })

// Checks every ERC-1271 signature.
export const signature = Policy.custom({ kind: "signature", address: myPolicy, initData: "0x" })
```

## Options

| Option     | Type                              | What it does                                            |
| ---------- | --------------------------------- | ------------------------------------------------------- |
| `kind`     | `"call"`, `"limit"`, `"signature"` | Where the policy runs.                                 |
| `address`  | address                           | Your policy contract.                                   |
| `initData` | bytes                             | Its configuration for this session.                     |
| `to`       | address                           | For `"call"` only: the contract it allows calling.      |
| `selector` | bytes4                            | For `"call"` only: the function it allows.              |

## How it's enforced

Your contract is installed into the session like Namera's own: as an action policy for a `"call"`, a user operation
policy for a `"limit"`, or an ERC-1271 policy for a `"signature"`. Smart Sessions calls it and rejects what it rejects.

## Good to know

- Namera hasn't reviewed your contract: Namera's audits cover its own contracts only, so test a custom policy
  thoroughly on a devnet before it guards real funds.
