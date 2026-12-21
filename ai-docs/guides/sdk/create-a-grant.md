# Create a grant

Have the owner sign a session into a Namera grant with Grant.create, on one or several chains, then describe it and check the signature with Grant.verify.

This guide has the owner sign a session into a **grant**, describes it for review, and verifies the signature.

A grant is a session bound to an account by the owner's signature. Creating one sends nothing on chain: the agent's
first operation on each chain enables the session there. `Grant` is `@stability experimental` in this release
candidate.

## Prerequisites

- `@namera-ai/sdk` and `viem` installed. See [Installation](./installation.md).
- The owner's key in `OWNER_KEY`. See [Create an account](./create-an-account.md).
- The agent's session key address in `AGENT_ADDRESS`. See [Create a session key](./create-a-session-key.md).

## Build the account

The owner's account is a Kernel 3.3 account on Base Sepolia.

```ts
// account.ts
import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, type Hex, http } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })
export const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
export const account = await KernelAccount.from({ client, owner })
```

The account doesn't need to be deployed. An undeployed account's grant carries its factory call, and the agent's
first operation deploys it.

## Define the session

The session names the agent's session key, a window and the policies. Every session needs a gas limit.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { type Address, parseEther, parseUnits } from "viem"

export const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
export const merchant = "0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254"

export const session = Session.from({
  signer: SessionKey.ecdsa(process.env.AGENT_ADDRESS as Address),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [merchant], amount: { lte: parseUnits("50", 6) } }),
    Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})
```

See [Define a session](./define-a-session.md) for the policies you can use.

## Create the grant

`Grant.create` checks the session, reads the enable nonce on the account's chain, and has the owner sign.

```ts
// grant.ts
import { Grant } from "@namera-ai/sdk"

import { account } from "./account.ts"
import { session, USDC } from "./session.ts"

export const grant = await Grant.create({ account, session })

console.log(Grant.describe(grant, { tokens: { [USDC]: { symbol: "USDC", decimals: 6 } } }).join("\n"))
```

```txt
For the kernel account 0x54d67428C78F7Aed6cDD916798b6a370B70405D4 on eip155:84532.
Signed by the session key 0x405632A8d8dD808327Ef07541995c7bB430882f8.
Valid from now until 2026-12-14T09:30:00.000Z.
May spend at most 200 USDC per day (UTC), transfers and approvals counted.
May transfer USDC (0x036CbD53842c5426634e7929541eC2318f3dCF7e), where to is 0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254 and amount is at most 50 USDC.
May use at most 0.01 native of gas per day (UTC), sponsored operations included.
```

Nothing is sent on chain. The owner signs once, and the grant holds the signature.

`Grant.create` refuses a session `Session.validate` reports problems for, so a grant can't carry a session the
contracts would reject.

`Grant.describe` recomputes its lines from the session's policies. It never trusts the `summary` stored in the grant,
so use it on any grant you receive. Token amounts show in raw units unless `tokens` gives the symbol and decimals.

> **Leave the session's salt random**
>
> **Two unused grants with one session key and one salt are interchangeable on chain**, so whoever relays the agent's
> first operation can enable either. Leave `salt` unset in `Session.from`, or revoke the first grant before you create
> the second.

## What the owner signs

The owner signs EIP-712 typed data, a `MultiChainSession` in the domain `{ name: "SmartSession", version: "1" }`.
It holds one entry per chain, and each entry binds:

- the chain id and the account;
- the compiled policies, the session validator and the session key;
- the salt and the window;
- the Smart Sessions address and the enable nonce.

Revoking or updating the grant spends the enable nonce, so the old signature can't enable the session again. Kernel
binds the chain in its ERC-1271 domain, so the owner signs once per chain.

## Cover several chains

Pass one account per chain. Each account is the same owner's account, built with a client on its own chain.

```ts
// multichain-grant.ts
import { Grant, KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { sepolia } from "viem/chains"

import { account, owner } from "./account.ts"
import { session } from "./session.ts"

export const sepoliaClient = createPublicClient({ chain: sepolia, transport: http() })
export const sepoliaAccount = await KernelAccount.from({ client: sepoliaClient, owner })

export const grant = await Grant.create({ account: [account, sepoliaAccount], session })

grant.chains.map((chain) => chain.chain) // => ["eip155:84532", "eip155:11155111"]
```

The grant lists each chain with its own contracts, enable nonce, session digest and signature. The owner signs once
for each chain.

Namera's contracts are deployed on Base, Arbitrum, OP Mainnet, Polygon, Avalanche, Robinhood Chain, Arc and Tempo, and
their testnets. See [Supported chains](./supported-chains.md).

## Sign somewhere else

`Grant.prepare` does everything but the signing: it checks the session, reads each chain and returns `typedData`,
the EIP-712 data to sign. `Grant.from` assembles the grant from the prepared one and the signature.

```ts
// prepare.ts
import { Grant } from "@namera-ai/sdk"

import { account } from "./account.ts"
import { session } from "./session.ts"

const prepared = await Grant.prepare({ account, session })

// On the owner's device: the account signs the typed data.
const signature = await account.signTypedData(prepared.typedData)

const grant = Grant.from({ ...prepared, signature })
```

Use the split when the owner signs on another device than the one that reads the chain. The typed data is the same
for every chain, but each chain's account signs it separately.

`signature` covers every chain. For a grant on several chains, pass `signatures` by chain id instead, each from the
account on that chain. `Grant.from` throws `GrantError` (`InvalidSignature`) for a chain without one.

## Verify a grant

`Grant.verify` checks a grant on the client's chain. It resolves with nothing when the grant checks out.

```ts
// verify.ts
import { Grant } from "@namera-ai/sdk"

import { client } from "./account.ts"
import { grant } from "./grant.ts"

await Grant.verify(client, grant)
```

It recomputes every chain's session digest from the session, then checks the owner's signature through the account:
ERC-1271, or ERC-6492 while the account is undeployed.

Verify any grant you didn't create yourself. A grant that was edited after signing fails with `DigestMismatch`.

## Options

| Option    | Type                                  | Meaning                                           |
| --------- | ------------------------------------- | ------------------------------------------------- |
| `account` | `SmartAccount` or an array of them    | The owner's account, one per chain to cover       |
| `session` | `Session`                             | The session to grant                              |
| `signal`  | `AbortSignal`                         | Cancels the chain reads and the signing           |

See the [Grant reference](../../reference/grant.md#create) for the types.

## Troubleshooting

### `SessionError` (`InvalidSession`)

`Session.validate` refused the session, for example a session without a gas limit. The error lists every problem;
fix the session and create the grant again.

### `AccountError`

The account wasn't built with Namera (`KernelAccount.from`), the accounts differ in address, two accounts are on one
chain, or the owner didn't sign. Build every account from the same owner, one per chain.

### `GrantError` (`DigestMismatch`)

`Grant.verify` found a session that doesn't match what the owner signed. Don't edit a grant: create a new one with the
changed session.

### `GrantError` (`InvalidSignature`)

The owner's signature doesn't verify for the account on that chain. Sign the typed data with the account itself
(`account.signTypedData`), not with the owner's key directly.

## Next steps

- [Hand a grant to an agent](./hand-a-grant-to-an-agent.md) Serialize the grant and parse it on the agent's side.
- [Act as the agent](./act-as-the-agent.md) Send the operation that enables the session.
- [Let an agent ask for access](./let-an-agent-ask-for-access.md) Start from the agent's grant request instead.
