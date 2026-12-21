# Use with viem actions

Extend a viem client with Namera's nameraActions decorator to call grant and smart account functions as client.namera.*, owner operations included.

This guide extends a viem client with `nameraActions()`, so Namera's functions are called as `client.namera.*`.

The decorator is optional. Each method calls the standalone function of the same name with the client as its first
argument, so `client.namera.grant.getStatus({ grant })` is `Grant.getStatus(client, { grant })`. It holds no state, and
viem's own actions are untouched. The decorator is experimental, so its API can change in a minor release.

## Prerequisites

- A grant, serialized as a token. See [Create a grant](./create-a-grant.md).
- For the owner operations: the owner's account and a bundler. See [Choose a bundler](./choose-a-bundler.md).

## Decorate a public client

Import `nameraActions` from the `decorators` entry and pass it to `extend`.

```ts
// reads.ts
import { Grant } from "@namera-ai/sdk"
import { nameraActions } from "@namera-ai/sdk/decorators"
import { createPublicClient, http } from "viem"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() }).extend(nameraActions())
const grant = Grant.parse(process.env.GRANT_TOKEN)

const status = await client.namera.grant.getStatus({ grant })
status.state // => "active"

await client.namera.grant.isEnabled({ grant }) // => true
```

The decorator adds one namespace, `namera`, with a `grant` and an `account` bag.

A public client gets the reads: `grant.create`, `prepare`, `verify`, `toAccount`, `check`, `getStatus`,
`getRemainingLimit`, `isEnabled`, `getUsage`, `list` and `watchStatus`, and `account.detect`, `isSessionsInstalled`
and `getOwners`.

`grant.create` and `grant.prepare` forward their options as they are, because the account carries its own client.

## Decorate the owner's bundler client

A bundler client, as `createBundlerClient` returns it, also gets the owner operations.

```ts
// owner.ts
import { Bundler, Grant, KernelAccount } from "@namera-ai/sdk"
import { nameraActions } from "@namera-ai/sdk/decorators"
import { createPublicClient, type Hex, http } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
const account = await KernelAccount.from({ client, owner })

const ownerClient = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
}).extend(nameraActions())

const grant = Grant.parse(process.env.GRANT_TOKEN)
const receipt = await ownerClient.namera.grant.revokeSync({ grant })
receipt?.status // => "success"
```

The owner operations are `grant.install`, `revoke`, `update`, `extend`, `renew` and `revokeAll`, and
`account.installSessions`, `addOwner`, `removeOwner`, `setThreshold`, `replaceOwner` and `addOwnerValidator`. Each has
a `*Sync` form that waits for the receipt.

`revokeSync` resolves to `undefined` when nothing was sent, because the grant was already revoked on that chain.

On a public client, the owner operations are a type error. The decorator reads whether the client has viem's
`sendUserOperation` to decide which methods to type.

## Decorator or standalone functions

Use the decorator when an app passes one viem client around and prefers `client.namera.grant.getStatus({ grant })`.
Use the standalone functions when you want each call to name its module.

The two are interchangeable in one codebase.

See the [`nameraActions` reference](../../reference/namera-actions.md) for every method's types.

## Troubleshooting

### `client.namera.grant.revoke` is a type error

The client is a public client. Extend the bundler client of the owner's account instead.

### `AccountError` from an owner operation

The bundler client's account isn't the grant's account. Build the bundler client with the account that signed the
grant.

## Next steps

- [Track a grant](./track-a-grant.md)
- [Revoke a grant](./revoke-a-grant.md)
- [Use as an EIP-1193 provider](./use-as-an-eip-1193-provider.md)
