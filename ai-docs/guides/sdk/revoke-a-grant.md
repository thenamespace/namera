# Revoke a grant

Revoke a Namera grant on every chain it covers with Grant.revoke, end every session of a smart account with Grant.revokeAll, or batch it with other owner calls.

This guide revokes a grant on every chain it covers, and every session of an account at once.

**Revoking** ends a grant on chain with an owner operation. It works whether or not the agent has used the grant yet.

## Prerequisites

- The owner's account, and the grant to revoke. See [Create a grant](./create-a-grant.md).
- A bundler for the owner's account. This guide uses Pimlico with its API key in `PIMLICO_API_KEY`.

## Build the owner's bundler client

The revocation is an owner operation, sent from the owner's account.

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

The bundler client's account must be the grant's account. The agent's account can't revoke its own grant.

## Revoke the grant

`Grant.revokeSync` sends the owner operation and waits for its receipt.

```ts
// revoke.ts
import { Grant } from "@namera-ai/sdk"

import { client } from "./account.ts"
import { grant } from "./grant.ts"
import { ownerClient } from "./owner-client.ts"

const receipt = await Grant.revokeSync(ownerClient, { grant })
receipt?.status // => "success"

const status = await Grant.getStatus(client, { grant })
status.state // => "revoked"
```

An enabled session is removed. The agent's next operation is refused with `PolicyViolationError` (`SessionRevoked`),
and the chain refuses it too if the agent skips the check.

An unused grant's enable signature is revoked, so the grant can never be enabled, even if it leaked.

Nothing is sent when the grant is already revoked. The result is then `undefined`, so revoking twice is safe.

`Grant.revoke` sends the same operation and returns its hash without waiting.

> **Revoking can't undo what is already confirmed**
>
> **Revoking stops new operations. It can't undo an operation that is already confirmed.** Revoke as soon as you
> suspect the agent's host, and check `Grant.getUsage` for what it sent before.

## Revoke on every chain

A grant on several chains is revoked chain by chain. Pass one owner bundler client per chain.

```ts
// revoke-everywhere.ts
import { Bundler, Grant } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

import { grant, sepoliaAccount, sepoliaClient } from "./multichain-grant.ts"
import { ownerClient } from "./owner-client.ts"

const sepoliaOwnerClient = createBundlerClient({
  account: sepoliaAccount,
  client: sepoliaClient,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const receipts = await Grant.revokeSync([ownerClient, sepoliaOwnerClient], { grant })

receipts.map((receipt) => receipt?.status) // => ["success", "success"]
```

Each chain gets its own owner operation. The grant can be enabled on one chain and unused on another: each is revoked
the way its state needs.

A chain you don't pass stays as it is. Pass a client for every chain in `grant.chains`, then confirm with
`Grant.getStatus` given a client per chain.

## Revoke every session of an account

`Grant.revokeAllSync` removes every session Smart Sessions has enabled for the account, in one owner operation.

```ts
// revoke-all.ts
import { Grant } from "@namera-ai/sdk"

import { grant } from "./grant.ts"
import { ownerClient } from "./owner-client.ts"

const receipt = await Grant.revokeAllSync(ownerClient, { grants: [grant] })

receipt?.status // => "success"
```

It removes enabled sessions whether or not you have their grants. Use it when an agent's host is compromised and you
don't know which grants it held.

`grants` lists grants whose unused enable signatures to revoke too.

> **Pass every unused grant to revokeAll**
>
> **An unused grant that isn't in `grants` stays enableable until it expires.** An enable signature can't be listed on
> chain, so `Grant.revokeAll` can't find it. Keep every grant you issue, and pass them all.

The result is `undefined` when there was nothing to revoke. Removing a session costs about 100,000 to 200,000 gas, and
an account holds up to 127 sessions.

## Batch with other owner calls

`Grant.revokeCalls` returns the owner's calls that revoke a grant, without sending anything.

```ts
// revoke-batch.ts
import { Grant } from "@namera-ai/sdk"

import { grant } from "./grant.ts"
import { ownerClient } from "./owner-client.ts"

const hash = await ownerClient.sendUserOperation({ calls: [...Grant.revokeCalls(grant)] })
```

The calls are Smart Sessions' `removeSession`. It removes an enabled session and spends the enable nonce, so an unused
grant can't enable the session either.

## Troubleshooting

### `AccountError`

The bundler client's account isn't the grant's account. Build the owner's bundler client with the account the grant
was created for.

### `GrantError` (`ChainNotCovered`)

A bundler client is on a chain the grant doesn't cover. Pass clients only for chains in `grant.chains`.

### The result is `undefined`

Nothing was sent: the grant was already revoked on that chain. `Grant.getStatus` shows `revoked`.

## Next steps

- [Track a grant](./track-a-grant.md) Confirm the state on every chain.
- [Security checklist](./security-checklist.md) What to do before an agent goes live.
- [The grant lifecycle](./grant-lifecycle.md) How revocation fits with the other states.
