# Renew, extend or update a grant

Change a Namera grant with one owner operation: extend its window with Grant.extend, change policies with Grant.update, or rotate keys with Grant.renew.

This guide extends a grant's window, updates its policies, and renews it for a new session key.

Each change is an owner operation: the owner's account sends it through the owner's bundler client, and pays its gas.
The agent can't make any of these changes. Reading a grant needs no key; see [Track a grant](./track-a-grant.md).

| Function       | Changes                          | Keeps                                    |
| -------------- | -------------------------------- | ---------------------------------------- |
| `Grant.extend` | The window                       | The session key, the policies, the usage |
| `Grant.update` | The policies and the window      | The session key, the usage               |
| `Grant.renew`  | The session key (a new grant)    | The policies, and usage under a `usageKey` |

## Prerequisites

- The owner's account, and the grant to change. See [Create a grant](./create-a-grant.md).
- A bundler for the owner's account. This guide uses Pimlico with its API key in `PIMLICO_API_KEY`.

## The owner's bundler client

Every change on this page goes through a viem bundler client for the owner's account.

```ts
// owner-client.ts
import { Bundler } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

import { account, client } from "./account.ts"

export const ownerClient = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})
```

The bundler client's account must be the grant's account. Any other account is refused with `AccountError`.

## Extend the window

`Grant.extendSync` moves the grant's window and waits for the operation.

```ts
// extend.ts
import { Grant, Session } from "@namera-ai/sdk"

import { grant } from "./grant.ts"
import { ownerClient } from "./owner-client.ts"

const { grant: extended, receipt } = await Grant.extendSync(ownerClient, {
  grant,
  validUntil: Session.expiresIn({ days: 7 })
})

receipt.status // => "success"
extended.id === grant.id // => true
```

The session, the session key and the permission id stay the same, so the limits keep what they have used.

`validUntil` and `validAfter` are in seconds. `validUntil: "never"` needs a session made with `unsafe: true`.

`Grant.extend` is a shorthand for `Grant.update` with only the window.

## Update the policies

`Grant.updateSync` takes policies out with `remove`, puts new ones in with `add`, and can move the window too.

```ts
// update.ts
import { Grant, Policy } from "@namera-ai/sdk"
import { parseUnits } from "viem"

import { grant } from "./grant.ts"
import { ownerClient } from "./owner-client.ts"
import { USDC } from "./session.ts"

const { grant: updated } = await Grant.updateSync(ownerClient, {
  grant,
  remove: [Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" })],
  add: [Policy.spend({ token: USDC, amount: parseUnits("100", 6), period: "day" })]
})

updated.session.policies.length // => 3
```

Each policy in `remove` must be one of the session's policies, built with the same options. The updated session is
validated before anything is sent.

The update keeps the permission id and what the limits have used.

The update works on a grant that isn't enabled yet too. It revokes the old grant's enable signature, so the old grant
can't enable the old policies again.

## Renew for a new session key

`Grant.renewSync` removes the grant's session and enables a new one, with the same policies and a new session key.
Use it to rotate an agent's key, or to hand its work to another agent.

```ts
// renew.ts
import { Grant, SessionKey } from "@namera-ai/sdk"
import type { Address } from "viem"

import { grant } from "./grant.ts"
import { ownerClient } from "./owner-client.ts"

const { grant: renewed } = await Grant.renewSync(ownerClient, {
  grant,
  signer: SessionKey.ecdsa(process.env.NEW_AGENT_ADDRESS as Address),
  resetUsage: true
})

renewed.id === grant.id // => false
```

The renewed session has a new key and a new salt, so a new permission id. The old grant can never be enabled again.

Limits with a `usageKey` keep counting where the old session left off. A limit without one would start from zero, so
`Grant.renew` refuses with `GrantError` (`UsageNotShared`) unless you pass `resetUsage: true`.

> **resetUsage gives the new agent fresh budgets**
>
> **With `resetUsage: true`, the renewed agent can spend a full budget again in the same period.** Give the session's
> limits a `usageKey` when you define them, or add one with `Grant.update` before renewing. See
> [Limit spending](./limit-spending.md).

`validAfter` and `validUntil` set a new window for the renewed session. Without them, it keeps the old one.

## Hand over the new grant

Extending, updating and renewing return a new grant. Give it to the agent with
[`Grant.serialize`](./hand-a-grant-to-an-agent.md): its session is the one on chain now.

The returned grant is already enabled on the chains you changed. Its chains carry no enable signature, and its agent
uses the session from its first operation.

The old agent stops working when a renewal lands. Give the new agent its session key and the renewed grant first.

## On several chains

Pass one owner bundler client per chain, for a grant created on several chains as in
[Create a grant](./create-a-grant.md#cover-several-chains). The result has `hashes` (or `receipts` for the `*Sync` functions) in the
order of the clients, and one grant.

```ts
// extend-everywhere.ts
import { Bundler, Grant, Session } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

import { grant, sepoliaAccount, sepoliaClient } from "./multichain-grant.ts"
import { ownerClient } from "./owner-client.ts"

const sepoliaOwnerClient = createBundlerClient({
  account: sepoliaAccount,
  client: sepoliaClient,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const { grant: extended, receipts } = await Grant.extendSync([ownerClient, sepoliaOwnerClient], {
  grant,
  validUntil: Session.expiresIn({ days: 30 })
})

receipts.map((receipt) => receipt.status) // => ["success", "success"]
extended.chains.length // => 2
```

The returned grant lists only the chains you passed. Pass a client for every chain the grant covers to keep them all.

## Batch with other owner calls

`Grant.updateCalls` and `Grant.renewCalls` return the owner's calls and the new session (`calls` and `session`),
without sending anything.
Send the calls in one operation with other calls of your own.

```ts
// batch.ts
import { Grant, Policy } from "@namera-ai/sdk"
import { parseUnits } from "viem"

import { grant } from "./grant.ts"
import { ownerClient } from "./owner-client.ts"
import { USDC } from "./session.ts"

const { calls } = Grant.updateCalls(grant, {
  remove: [Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" })],
  add: [Policy.spend({ token: USDC, amount: parseUnits("100", 6), period: "day" })]
})

const hash = await ownerClient.sendUserOperation({ calls: [...calls] })
```

`Grant.updateCalls` works on an enabled grant only. `Grant.update` also handles a grant that isn't enabled yet, and
returns the updated grant.

Both throw `GrantError` or `SessionError` for a session that can't be built. `Grant.revokeCalls` is the same for a
revocation; see [Revoke a grant](./revoke-a-grant.md).

## Options

| Option       | Functions                   | Meaning                                                             |
| ------------ | --------------------------- | ------------------------------------------------------------------- |
| `grant`      | all                         | The grant to change                                                 |
| `validUntil` | all (required for `extend`) | The new end of the window, in seconds, or `"never"`                 |
| `validAfter` | all                         | The new start of the window, in seconds                             |
| `add`        | `update`                    | Policies to put in                                                  |
| `remove`     | `update`                    | Policies to take out, each one of the session's                     |
| `signer`     | `renew`                     | The new session key                                                 |
| `resetUsage` | `renew`                     | Lets limits without a usage key start from zero                     |

`Grant.extend`, `Grant.update` and `Grant.renew` return the operation's `hash` and the new grant without waiting.
Their `*Sync` twins wait and return the `receipt`. See the [Grant reference](../../reference/grant.md).

## Troubleshooting

### `GrantError` (`PolicyNotFound`)

A policy in `remove` isn't one of the session's policies. Build it with the same options, or take it from
`grant.session.policies`.

### `GrantError` (`RemovalWidens`)

Removing a call policy while `Policy.anyCall` stays would let its calls through `anyCall`, without its conditions.
Remove `Policy.anyCall` in the same update, or narrow the policy's conditions instead.

### `GrantError` (`UsageNotShared`)

A limit has no usage key, so the renewed session would start it from zero. Add a `usageKey` with `Grant.update`
first, or pass `resetUsage: true`.

### `SessionError` (`InvalidSession`)

The changed session is one `Session.validate` refuses, for example one without a call policy left. Fix the change
and send it again.

### `AccountError`

The bundler client's account isn't the grant's account. Build the owner's bundler client with the account the grant
was created for.

## Next steps

- [Revoke a grant](./revoke-a-grant.md) End a grant on every chain.
- [Track a grant](./track-a-grant.md) Check the new window and budgets.
- [The grant lifecycle](./grant-lifecycle.md) How grants move between states.
