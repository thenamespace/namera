# Track a grant

Read a Namera grant's state and remaining budgets with Grant.getStatus, list operations sent under it with Grant.getUsage, and watch it with Grant.watchStatus.

This guide reads a grant's state, budgets and history, and watches it for changes.

Every function on this page reads the chain without a key. The owner, the agent, or a dashboard can run them.

## Prerequisites

- A grant. See [Create a grant](./create-a-grant.md).
- A client on each chain the grant covers.

## Read the state

`Grant.getStatus` returns the grant's state overall, on each chain, and what each budget has used.

```ts
// status.ts
import { Grant } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })
export const grant = Grant.parse(process.env.GRANT_TOKEN)

const status = await Grant.getStatus(client, { grant })

status.state // => "active"
status.validUntil // => 1797240600
status.limits[0]
// => { kind: "spend", token: "0x036CbD53842c5426634e7929541eC2318f3dCF7e", budget: 200000000n, used: 25000000n, remaining: 175000000n, period: 86400, resetsAt: 1796688000 }
```

| State            | Meaning                                                          |
| ---------------- | ---------------------------------------------------------------- |
| `pending-enable` | Signed, but the agent's first operation hasn't enabled it yet     |
| `active`         | Enabled and within its window                                    |
| `not-yet-valid`  | Its window hasn't started                                        |
| `expired`        | Its window has ended                                             |
| `revoked`        | Removed by the owner, or its enable signature was revoked        |

For a grant on several chains, pass one client per chain. `status.chains` holds each chain's state, and `status.state`
is the most usable of them: a grant active on one chain and revoked on another reads `active`.

`status.limits` are the first chain's budgets. `period` is in seconds, 0 for the lifetime, and `resetsAt` is when the
next period starts. A limit with a `usageKey` counts with the account's other sessions under that key.

An enabled grant's window is read from the chain, so it reflects an extension or an update.

## Read what a budget has left

`Grant.getRemainingLimit` returns the tightest budget for one token, or for native value without `token`.

```ts
// remaining.ts
import { Grant } from "@namera-ai/sdk"

import { client, grant } from "./status.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

await Grant.getRemainingLimit(client, { grant, token: USDC })
// => { remaining: 175000000n, resetsAt: 1796688000 }

await Grant.getRemainingLimit(client, { grant })
// => undefined
```

The result is `undefined` when nothing limits that token or native value. The session in this example has no
`Policy.value`, so native value has no budget.

`Grant.isEnabled(client, { grant })` returns whether the session is enabled on the client's chain.

## List the operations sent under a grant

`Grant.getUsage` returns the operations sent under the grant on the client's chain, oldest first.

```ts
// usage.ts
import { Grant } from "@namera-ai/sdk"

import { client, grant } from "./status.ts"

const usage = await Grant.getUsage(client, { grant, fromBlock: 34_120_000n })

usage.map((operation) => [operation.mode, operation.lane, operation.success])
// => [["enable", 0, true], ["use", 0, true]]
```

Each operation has its `userOpHash`, `transactionHash`, `blockNumber`, `success`, `actualGasCost`, `actualGasUsed`,
`lane`, and `mode`: `enable` for the operation that enabled the session, `use` for the others.

The operations are read from the EntryPoint's logs for the account, `pageSize` blocks at a time (10,000 by default).
Pass `fromBlock`, the block the grant was created in: reading from block 0 takes many requests on a long chain.

An operation bundled through a contract other than the EntryPoint can't be read and is left out.

## List the sessions on an account

`Grant.list` returns every session enabled on an account, matched to the grants you pass by permission id.

```ts
// list.ts
import { Grant } from "@namera-ai/sdk"

import { client, grant } from "./status.ts"

const sessions = await Grant.list(client, {
  account: "0x54d67428C78F7Aed6cDD916798b6a370B70405D4",
  grants: [grant]
})

sessions.map((session) => [session.id === grant.id, session.foreign])
// => [[true, false], [false, true]]
```

Each entry has the session's `id`, `validAfter` and `validUntil`, the matching `grant`, and `foreign`. Smart Sessions
stores ids, not sessions, so a session without a grant among those you pass is `foreign`.

Only enabled sessions are listed. A grant whose first operation hasn't run isn't on chain yet.

## Watch a grant

`Grant.watchStatus` calls `onChange` with the status now and whenever it changes, read on each new block.

```ts
// watch.ts
import { Grant } from "@namera-ai/sdk"

import { client, grant } from "./status.ts"

const watcher = Grant.watchStatus(client, {
  grant,
  onChange: (status) => console.log(status.state, status.limits[0]?.used),
  onError: (error) => console.error(error.message)
})

// Stop watching.
watcher.off()
```

```txt
pending-enable 0n
active 25000000n
revoked 25000000n
```

`onChange` runs once for each change, not on every block. `onError` runs when a read fails, and the watch goes on.

`pollingInterval` sets how often to poll for blocks, in milliseconds. It defaults to the client's interval.

A revoked session's budgets keep their usage. The counters belong to the session's configuration on the account,
not to its enablement.

## Troubleshooting

### `GrantError` (`ChainNotCovered`)

A client's chain isn't one of the grant's chains. Pass clients only for chains in `grant.chains`.

### `getUsage` is slow

It reads logs from block 0 by default. Pass `fromBlock`, and raise `pageSize` if your RPC allows wider log ranges.

## Next steps

- [Renew, extend or update a grant](./renew-extend-or-update-a-grant.md) Change a grant once you see how it's used.
- [Revoke a grant](./revoke-a-grant.md) End a grant on every chain.
- [The grant lifecycle](./grant-lifecycle.md) How a grant moves between states.
