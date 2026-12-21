# Multichain grants

How one Namera grant covers the same smart account on several chains: one owner signature per chain, enabled per chain, separate limits, revoked everywhere.

A **multichain grant** is one grant that covers the same account on several chains. The agent gets one token, and
the session works on every chain the owner signed for.

```mermaid
sequenceDiagram
  participant O as Owner
  participant A as Agent
  participant B as Base Sepolia
  participant P as OP Sepolia
  O->>O: Grant.create with both accounts: one MultiChainSession
  O->>O: Signs once per chain (chains[0], chains[1])
  O->>A: The grant
  A->>B: First operation enables the session on Base Sepolia
  A->>P: First operation enables the session on OP Sepolia
  O->>B: Grant.revoke: one owner operation
  O->>P: Grant.revoke: one owner operation
```

## One grant, one signature per chain

Pass `Grant.create` one account per chain: the same account, built on each chain's client. A Kernel account built
from the same owner and `index` has the same address on every chain, so `KernelAccount.from` gives you the same
account twice.

```ts
// multichain.ts
import { Grant, KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import type { Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia, optimismSepolia } from "viem/chains"

import { session } from "./session.ts"

const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
const onBaseSepolia = await KernelAccount.from({
  client: createPublicClient({ chain: baseSepolia, transport: http() }),
  owner
})
const onOpSepolia = await KernelAccount.from({
  client: createPublicClient({ chain: optimismSepolia, transport: http() }),
  owner
})

const grant = await Grant.create({ account: [onBaseSepolia, onOpSepolia], session })

console.log(onBaseSepolia.address === onOpSepolia.address)
console.log(grant.chains.map((chain) => chain.chain))
console.log(grant.chains[0]?.signature === grant.chains[1]?.signature)
```

```text
true
[ 'eip155:84532', 'eip155:11155420' ]
false
```

`session.ts` is the session from the [Quickstart](./quickstart.md). Accounts at different addresses, or two
accounts on the same chain, are refused with `AccountError`.

The owner signs one EIP-712 structure, `MultiChainSession`, whose domain has no chain id, so it lists every chain's
session at once. But the owner signs it through the account's ERC-1271, and Kernel wraps the hash in a domain that
includes the chain id; `WebAuthnValidator` binds the chain the same way for passkey owners. So `Grant.create` asks the
owner to sign once per chain, and each chain keeps its own signature. With a local key that is invisible. With a
wallet or a passkey, the owner approves once per chain.

To sign outside the SDK, `Grant.prepare` returns the typed data, the same for every chain. Sign it through each
chain's account, then pass the results to `Grant.from` as `signatures`, by chain id. See
[Create a grant](./create-a-grant.md).

## Enabled per chain

A grant is enabled on each chain separately, by the agent's first operation on that chain. The agent calls
`Grant.toAccount` with a client for the chain it wants to act on, and the grant's entry for that chain supplies the
contracts, the nonce and the signature.

A grant used only on Base Sepolia stays `pending-enable` on OP Sepolia. On a chain the grant doesn't cover,
`Grant.toAccount` rejects with `GrantError` (`ChainNotCovered`).

`Grant.getStatus` takes one client per chain and reports each chain's state in `chains`, with the most usable state
overall. See [The grant lifecycle](./grant-lifecycle.md).

## Limits are per chain

Each chain enforces the session with its own contracts and its own counters. Nothing on one chain sees what the
agent did on another.

> **Each chain has its own budget**
>
>   **A 100 USDC daily limit on two chains lets the agent spend 200 USDC a day.** Divide each budget by the number of
>   chains the grant covers.

## Revoking everywhere

The owner revokes a multichain grant with one owner operation per chain. Pass `Grant.revoke` one bundler client per
chain, each for the owner's account on that chain, and it returns one result per chain.

```ts
// revoke-everywhere.ts
import { Bundler, Grant, KernelAccount } from "@namera-ai/sdk"
import { readFileSync } from "node:fs"
import { createPublicClient, http } from "viem"
import type { Chain, Hex } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia, optimismSepolia } from "viem/chains"

const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
const grant = Grant.parse(readFileSync("grant.txt", "utf8"))

const ownerOn = async (chain: Chain) => {
  const client = createPublicClient({ chain, transport: http() })
  const account = await KernelAccount.from({ client, owner })
  return createBundlerClient({
    account,
    client,
    ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
  })
}

const receipts = await Grant.revokeSync([await ownerOn(baseSepolia), await ownerOn(optimismSepolia)], { grant })

console.log(receipts.map((receipt) => receipt?.status))
```

```text
[ 'success', 'success' ]
```

A chain where the grant is already revoked sends nothing, and its result is `undefined`. Revoking on one chain leaves
the others as they were, so pass every chain the grant covers. `Grant.update`, `Grant.extend` and `Grant.renew` take
one client per chain the same way.

## Chains

Namera's contracts are at the same addresses on every chain they are deployed on: Base, Sepolia, Base Sepolia,
Arbitrum Sepolia and OP Sepolia. A grant can cover any of them. See [Supported chains](./supported-chains.md).

## Next steps

- [Create a grant](./create-a-grant.md): sign a grant for one chain or several.
- [Act as the agent](./act-as-the-agent.md): send operations on each chain.
- [Revoke a grant](./revoke-a-grant.md): end a grant on every chain.
