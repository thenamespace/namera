# The grant lifecycle

Every stage of a Namera grant, from created and enabled to expired or revoked, the states Grant.getStatus reports, and what each step costs in gas.

The **grant lifecycle** is the path a grant takes from the owner's signature to its end: created off chain, enabled
on each chain, used by the agent, changed by the owner, and finally expired or revoked.

```mermaid
stateDiagram-v2
  [*] --> PendingEnable: Grant.create (owner signs, nothing sent)
  PendingEnable --> Active: first agent operation, or Grant.install
  Active --> Active: Grant.extend, update or renew (owner operations, new grant)
  Active --> Expired: validUntil passes
  PendingEnable --> Revoked: Grant.revoke
  Active --> Revoked: Grant.revoke
  Expired --> Revoked: Grant.revoke
  state "pending-enable" as PendingEnable
  state "active" as Active
  state "expired" as Expired
  state "revoked" as Revoked
```

## Statuses

`Grant.getStatus` reads a grant's state without any key. Pass one client, or one per chain of the grant.

| State            | When                                                                     |
| ---------------- | ------------------------------------------------------------------------ |
| `pending-enable` | Not enabled yet on that chain, and the grant can still enable it         |
| `active`         | Enabled, and inside its window                                           |
| `not-yet-valid`  | Before `validAfter`                                                      |
| `expired`        | After `validUntil`                                                       |
| `revoked`        | Removed, or its enable signature spent, so it can never be enabled again |

Each chain has its own state, in `chains`. The overall `state` is the most usable of them, in the order `active`,
`pending-enable`, `not-yet-valid`, `expired`, `revoked`: a grant active on one chain and revoked on another can still
act. `limits` lists each budget of the first chain with what it has used and has left this period.

```ts
// status.ts
import { Grant } from "@namera-ai/sdk"
import { readFileSync } from "node:fs"
import { createPublicClient, http } from "viem"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const grant = Grant.parse(readFileSync("grant.txt", "utf8"))

const status = await Grant.getStatus(client, { grant })

console.log(status.state, status.validUntil)
console.log(status.chains.map((chain) => [chain.chain, chain.state, chain.enabled]))
```

```text
pending-enable 1797245155
[ [ 'eip155:84532', 'pending-enable', false ] ]
```

`Grant.watchStatus` calls back with the status on every change, `Grant.isEnabled` reads one chain, and
`Grant.getRemainingLimit` reads what is left of a token's budget. See [Track a grant](./track-a-grant.md).

## Created

`Grant.create` validates the session, reads each chain's enable nonce, and has the owner sign. Nothing is sent, so
creating a grant costs only the owner's signature, one per chain. The grant is `pending-enable`, or `not-yet-valid`
when its window starts later.

## Enabled, per chain

A session is **enabled** on a chain by the agent's first operation there. That operation carries the whole session
and the owner's signature, and Smart Sessions stores the session before validating the operation. It deploys the
account too if it isn't deployed. The enable costs gas as part of that operation, paid by the account or a paymaster.

The owner can enable the session first instead, with `Grant.install` or `Grant.installSync`, as one owner operation.
The owner must when the session is too large for the agent's first operation: over 8,192 bytes, `Grant.toAccount`
refuses with `GrantError` (`EnableTooLarge`). A grant from `Grant.installSync` carries no signature, because the
session is already enabled.

Each chain is enabled on its own. A grant active on Base Sepolia is still `pending-enable` on OP Sepolia until the
agent's first operation there. See [Multichain grants](./multichain-grants.md).

## Used

Every operation after the first carries only the session's permission id. Smart Sessions checks the policies, and the
limits count what the operation spends, sends and costs. Reading usage is free: `Grant.getUsage` lists the operations
sent under the grant, from the EntryPoint's logs.

## Changed by the owner

The owner changes a grant with one owner operation per chain. Each function returns the operation's hash and a new
grant to hand to the agent. Each also has a `Sync` form that waits for the receipt. `Grant.updateCalls` and
`Grant.renewCalls` return the calls instead, to batch yourself.

| Function       | What changes                              | Permission id | Usage so far                                 |
| -------------- | ----------------------------------------- | ------------- | -------------------------------------------- |
| `Grant.extend` | The window                                | Kept          | Kept                                         |
| `Grant.update` | Policies added or removed, and the window | Kept          | Kept                                         |
| `Grant.renew`  | The session key, and optionally the window | New          | Kept for limits with a `usageKey`            |

- **Extending** keeps the session, its agent and its usage. It is `Grant.update` with only the window.
- **Updating** validates the updated session first. It spends the old grant's enable signature, so the old grant
  can't bring the old policies back.
- **Renewing** removes the session and enables one with the same policies and a new key. A limit without a `usageKey`
  would restart from zero, so the renewal is refused with `GrantError` (`UsageNotShared`) unless `resetUsage: true`.
  The old agent stops working when the operation lands.

The grants these functions return are installed: they carry no enable signature, and the agent uses the session as it
is. See [Renew, extend or update a grant](./renew-extend-or-update-a-grant.md).

## Expired

After `validUntil`, the EntryPoint refuses the session's operations and the state is `expired`. Expiry needs no
operation and costs nothing. An expired session still holds one of the account's 127 session slots until it is
revoked.

## Revoked

The owner **revokes** a grant with `Grant.revoke`, one owner operation per chain. It removes an enabled session, and
spends an unused grant's enable signature, so a leaked grant can never be enabled. Revoking again sends nothing and
returns `undefined`.

```ts
// revoke.ts
import { Bundler, Grant } from "@namera-ai/sdk"
import { readFileSync } from "node:fs"
import { createBundlerClient } from "viem/account-abstraction"

import { account, client } from "./account.ts"

const owner = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})
const grant = Grant.parse(readFileSync("grant.txt", "utf8"))

const receipt = await Grant.revokeSync(owner, { grant })
const status = await Grant.getStatus(client, { grant })

console.log(receipt?.status, status.state)
```

```text
success revoked
```

`account.ts` is the owner's account from the [Quickstart](./quickstart.md). Revoking stops new operations. It
can't undo an operation that is already confirmed.

`Grant.revokeAll` removes every session Smart Sessions has enabled for the account, in one owner operation: the panic
button for a compromised agent host. Unused grants can't be listed on chain, so pass them in `grants` to revoke their
enable signatures too. See [Revoke a grant](./revoke-a-grant.md).

> **An unused grant you don't revoke can still be enabled**
>
>   **`Grant.revokeAll` can't find grants that were never used.** Keep every grant you sign, and pass the unused ones in
>   `grants`, or they stay enableable until they expire.

## What each step costs

| Step                                     | Who     | Costs                                                  |
| ---------------------------------------- | ------- | ------------------------------------------------------ |
| Create                                   | Owner   | One signature per chain, no gas                        |
| Enable on first use                      | Agent   | Gas, as part of the agent's first operation            |
| Enable with `Grant.install`              | Owner   | One owner operation                                    |
| Use                                      | Agent   | Each operation's gas, policy checks included           |
| Extend, update or renew                  | Owner   | One owner operation per chain                          |
| Expire                                   | Nobody  | Nothing                                                |
| Revoke                                   | Owner   | One owner operation per chain; nothing if already revoked |
| Read status, limits and usage            | Anyone  | Reads from the chain, no gas                           |

Removing a session costs about 100,000 to 200,000 gas.

## Next steps

- [Track a grant](./track-a-grant.md): watch its status and limits.
- [Renew, extend or update a grant](./renew-extend-or-update-a-grant.md): change it without a new signature.
- [Revoke a grant](./revoke-a-grant.md): end it on chain.
