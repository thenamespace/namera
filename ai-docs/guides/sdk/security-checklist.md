# Security checklist

What to check before an AI agent gets a Namera grant on a smart account with real funds: least privilege, spend and gas limits, expiry, keys and revocation.

This guide is the list to go through before an agent acts on an account that holds real funds.

## Prerequisites

- A session you plan to grant. See [Define a session](./define-a-session.md).
- The owner's bundler client, for revoking. See [Choose a bundler](./choose-a-bundler.md).

## Know what you are running

Namera v2's contracts have been audited internally with AI-assisted security audits, not by an outside firm. Some
SDK APIs are marked experimental and can change in a minor release.

- Put only amounts on the account that you can afford to lose.
- Read [Audits and reviews](https://namera.ai/docs/contracts/audits-and-reviews) and the [trust model](https://namera.ai/docs/contracts/trust-model).
- Pin `@namera-ai/sdk` and `@namera-ai/contracts` to an exact version, and read the changelog before you upgrade.

## Allow only the calls the agent needs

A session is deny by default: the agent may only make the calls a call policy allows. Keep that list short and exact.

- Prefer the narrowest builder. `Policy.erc20Transfer` with a `to` list and an `amount` cap beats `Policy.function`
  without conditions, which beats `Policy.call`.
- Put a condition on every address and amount argument. `Session.validate` warns about unconditioned ones.
- Allow approvals only with `Policy.approvals`, which caps the spenders and the amount. It refuses
  `increaseAllowance`.
- Allow signing only for the typed data the agent needs, with conditions on its fields (`Policy.signTypedData`).

> **Never ship Policy.anyCall**
>
>   **An agent with `Policy.anyCall` can call any contract with anything the account holds.** It needs `unsafe: true`
>   for that reason. List the contracts and functions the agent calls instead.

Run `Session.validate` with the account and treat every warning as a question to answer:

```ts
// validate.ts
import { Session } from "@namera-ai/sdk"

import { account } from "./account.ts"
import { session } from "./session.ts"

const result = Session.validate(session, { account: account.address })

result.problems // => []
result.warnings.map((warning) => warning.code) // => []
```

With `account`, `validate` also refuses a session that signs for the account's own domain.

## Limit everything the calls can spend

Every allowed call must also fit within every limit.

- **`Policy.spend`** for each token the agent can move, per period. It counts every transfer and approval of that
  token in the session.
- **`Policy.value`** when the agent can send ETH.
- **`Policy.rateLimit`** to cap how many operations it sends per period.
- **`Policy.gas`**, which every session needs. Without a paymaster, the account pays each operation's fees, and the
  agent sets them.

Set `sponsored: true` only when the agent uses a paymaster. A sponsored session's gas still counts against
`Policy.gas`. See [Cap gas](./cap-gas.md).

## Make it expire

- Set `validUntil` to the shortest window that works, with `Session.expiresIn`. Renew the grant when it runs out
  instead of starting long.
- A session without an end needs `validUntil: "never"` with `unsafe: true`. Don't ship one.
- `Session.validate` warns about sessions over 90 days.

See [Renew, extend or update a grant](./renew-extend-or-update-a-grant.md).

## Keep keys where they belong

- **The owner's key never reaches the agent's host.** The owner signs the grant once, wherever the owner's key lives.
- **The session key is the agent's secret.** The grant alone can't act: every operation needs the session key's
  signature. Keep the key in a key store, not in code or logs.
- On a server, use the Node key stores: `Keystore.file` (encrypted files, a `0700` folder and `0600` files) or
  `Keystore.osKeychain`. Read the password or the key from the environment, never from source.
- Leave the session's `salt` random. Two grants made with one session key and one salt are interchangeable on chain
  before either is used.

```ts
// session-key.ts
import { Keystore } from "@namera-ai/sdk"
import { Keystore as NodeKeystore } from "@namera-ai/sdk/node"

const store = NodeKeystore.file({ path: "./keys", password: process.env.KEYS_PASSWORD as string })
const key = await Keystore.create(store, { curve: "secp256k1", label: "checkout-agent" })

export const sessionKey = await Keystore.toAccount(store, { id: key.id })
```

See [Store keys safely](./store-keys-safely.md).

## Plan how you will revoke

Decide before launch who revokes, how, and how fast.

- **One grant:** `Grant.revoke` removes an enabled session, and revokes an unused grant's enable signature so it can
  never be enabled. Revoke on every chain the grant covers, with one bundler client per chain.
- **Everything:** `Grant.revokeAll` removes every session enabled on the account in one owner operation. It is the
  panic button for a compromised agent host.
- **Keep every grant you issue.** An unused grant's enable signature can't be listed on chain. `revokeAll` revokes the
  unused grants you pass in `grants`; any other stays enableable until it expires.
- **Fund the owner's gas.** Removing a session costs about 100,000 to 200,000 gas.
- **Rehearse it on Base Sepolia**, and time it.

```ts
// revoke-all.ts
import { Bundler, Grant, KernelAccount } from "@namera-ai/sdk"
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
})

const issued = [Grant.parse(process.env.GRANT_TOKEN)]
const receipt = await Grant.revokeAllSync(ownerClient, { grants: issued })
receipt?.status // => "success"
```

Revoking stops new operations. It can't undo an operation that is already confirmed. See
[Revoke a grant](./revoke-a-grant.md).

## Watch what the agent does

- `Grant.watchStatus` calls back whenever a grant's status changes, read on each new block.
- `Grant.getStatus` shows what each budget has used and has left.
- `Grant.getUsage` lists the operations sent under a grant.

Alert on a budget close to empty, or on operations at hours the agent shouldn't run. See
[Track a grant](./track-a-grant.md).

## Remember what the checks are

The agent's account checks every operation against the session's policies before the session key signs, and
`Grant.check` runs the same check without a key. Both are advisory: the contracts decide. Two lanes can each pass the
check and together exceed a budget, and then one operation fails on chain. The limits still hold.

## Next steps

- [Trust model](https://namera.ai/docs/contracts/trust-model)
- [Revoke a grant](./revoke-a-grant.md)
- [Test your integration](./test-against-a-devnet.md)
