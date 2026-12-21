# Grants

The owner's app creates and serializes the grant (`Grant.create`, `Grant.serialize`). The agent parses it
(`Grant.parse`) and turns it into a viem smart account (`Grant.toAccount`) signed by its session key. Anyone can read
a grant's status with `Grant.getStatus`. Revoke with `Grant.revoke`, or `Grant.revokeAll` for every session at once.

## Guides

- [Create a grant](../../guides/sdk/create-a-grant.md) Have the owner sign a session into a Namera grant with Grant.create, on one or several chains, then describe it and check the signature with Grant.verify.
- [Hand a grant to an agent](../../guides/sdk/hand-a-grant-to-an-agent.md) Serialize a Namera grant as JSON or an nmr1_ token with Grant.serialize, send it to the AI agent, and parse it back with Grant.parse on the agent's side.
- [Act as the agent](../../guides/sdk/act-as-the-agent.md) Turn a Namera grant into a viem smart account with Grant.toAccount, sign with the AI agent's session key, and send ERC-4337 operations through a bundler.
- [Check calls before sending](../../guides/sdk/check-calls-before-sending.md) Check whether a Namera grant's session would allow calls with Grant.check, without the session key, and read each refusal by tag, such as SpendLimitExceeded.
- [Track a grant](../../guides/sdk/track-a-grant.md) Read a Namera grant's state and remaining budgets with Grant.getStatus, list operations sent under it with Grant.getUsage, and watch it with Grant.watchStatus.
- [Renew, extend or update a grant](../../guides/sdk/renew-extend-or-update-a-grant.md) Change a Namera grant with one owner operation: extend its window with Grant.extend, change policies with Grant.update, or rotate keys with Grant.renew.
- [Revoke a grant](../../guides/sdk/revoke-a-grant.md) Revoke a Namera grant on every chain it covers with Grant.revoke, end every session of a smart account with Grant.revokeAll, or batch it with other owner calls.
- [Run operations in parallel](../../guides/sdk/run-operations-in-parallel.md) Send an AI agent's ERC-4337 operations in parallel on separate nonce lanes with Grant.toAccount's lane option, and find an operation's lane with Grant.laneOf.
- [Let an agent ask for access](../../guides/sdk/let-an-agent-ask-for-access.md) Have an AI agent propose the session it needs as a Namera grant request with GrantRequest.create, then review, tighten and sign it with Grant.create.

## Checking a grant and revoking it

Anyone can read a grant's status and remaining limits without a key. Revoking is an owner operation: it needs the
owner's account, a bundler and gas, and must run on every chain the grant covers. Run the file to revoke a grant on
Base Sepolia.

```ts
import { Bundler, Grant, KernelAccount } from "@namera-ai/sdk"
import { type Chain, type Client, createPublicClient, type Hex, http, type LocalAccount, type Transport } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const status = async (
  options: { readonly client: Client<Transport, Chain, LocalAccount | undefined>; readonly token: string }
) => {
  const { limits, state } = await Grant.getStatus(options.client, { grant: Grant.parse(options.token) })
  return { state, limits }
}

export const revoke = async (options: {
  readonly client: Client<Transport, Chain, LocalAccount | undefined>
  readonly bundler: Bundler.Bundler
  readonly owner: LocalAccount
  readonly token: string
}) => {
  const account = await KernelAccount.from({ client: options.client, owner: options.owner })
  const ownerClient = createBundlerClient({ account, client: options.client, ...options.bundler })
  const receipt = await Grant.revokeSync(ownerClient, { grant: Grant.parse(options.token) })
  return receipt?.status
}

if (import.meta.main) {
  const client = createPublicClient({ chain: baseSepolia, transport: http() })
  const token = process.env["GRANT_TOKEN"] as string
  console.log(await status({ client, token }))
  console.log(
    await revoke({
      client,
      bundler: Bundler.pimlico({ apiKey: process.env["PIMLICO_API_KEY"] as string }),
      owner: privateKeyToAccount(process.env["OWNER_KEY"] as Hex),
      token
    })
  )
}
```
