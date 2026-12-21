# Act as the agent

Turn a Namera grant into a viem smart account with Grant.toAccount, sign with the AI agent's session key, and send ERC-4337 operations through a bundler.

This guide turns a grant into the agent's account and sends its first operation, which enables the session.

## Prerequisites

- A grant on the agent's side, in `GRANT_TOKEN`. See [Hand a grant to an agent](./hand-a-grant-to-an-agent.md).
- The session key the grant names, in `AGENT_KEY`. See [Store keys safely](./store-keys-safely.md).
- A bundler. This guide uses Pimlico with its API key in `PIMLICO_API_KEY`. See
  [Choose a bundler](./choose-a-bundler.md).
- USDC in the account on Base Sepolia, and native currency for gas.

## Build the agent's account

`Grant.toAccount` returns a viem smart account at the owner's account address. It signs with the session key.

```ts
// agent.ts
import { Bundler, Grant } from "@namera-ai/sdk"
import { createPublicClient, type Hex, http } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })
export const grant = Grant.parse(process.env.GRANT_TOKEN)
const sessionKey = privateKeyToAccount(process.env.AGENT_KEY as Hex)

export const agent = await Grant.toAccount(client, { grant, signer: sessionKey })
export const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

agent.address // => "0x54d67428C78F7Aed6cDD916798b6a370B70405D4"
```

The agent's account is the owner's account. Operations come from the owner's address, and the session decides what
they may do.

The account acts on the client's chain, which the grant must cover. The bundler client is viem's own:
`Bundler.pimlico` adds the transport and the fee hook.

The signer is a viem local account for an ECDSA session key, or a viem WebAuthn account for a passkey. For a session
key with a threshold, pass an array of signers, as many as the threshold.

## Send the first operation

Send calls with viem's `sendUserOperation`.

```ts
// pay.ts
import { erc20Abi, parseUnits } from "viem"

import { bundler } from "./agent.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254"

const hash = await bundler.sendUserOperation({
  calls: [{ to: USDC, abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("25", 6)] }]
})
const receipt = await bundler.waitForUserOperationReceipt({ hash })

receipt.success // => true
```

The first operation on a chain **enables** the session: it carries the grant, and Smart Sessions installs the session
before running the calls. Later operations use the enabled session.

If the account isn't deployed, the same operation deploys it, from the factory call the grant carries.

Before the session key signs, the account checks the operation against the session's policies, with the limits'
usage read from the chain. The contracts still decide: the check is advisory.

## Handle a refused call

A call the session doesn't allow is refused before anything is signed, with a `PolicyViolationError`.

```ts
// refused.ts
import { PolicyViolationError } from "@namera-ai/sdk"
import { erc20Abi, parseUnits } from "viem"

import { bundler } from "./agent.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254"

try {
  await bundler.sendUserOperation({
    calls: [{ to: USDC, abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("75", 6)] }]
  })
} catch (error) {
  if (!PolicyViolationError.isPolicyViolationError(error)) throw error
  console.log(error.reason._tag)
  console.log(error.reason.hint)
}
```

```txt
ArgumentRejected
Change the call's arguments to what the session allows; `Grant.describe` lists its conditions.
```

The session allows transfers of at most 50 USDC to the merchant, so a 75 USDC transfer breaks the condition on its
arguments.

`error.violations` lists every reason, and `error.reason` is the first. See
[Check calls before sending](./check-calls-before-sending.md) for every reason by tag.

With `check: false`, the account signs without checking, and the chain refuses the operation instead. Keep the
default unless you test the contracts themselves.

## Enable the session from the owner's account

The owner can enable a session before the agent's first operation, with an owner operation.

```ts
// install.ts
import { Bundler, Grant } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

import { account, client } from "./account.ts"
import { grant } from "./grant.ts"

const ownerClient = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const { grant: installed } = await Grant.installSync(ownerClient, { session: grant.session })

await Grant.isEnabled(client, { grant: installed }) // => true
```

`Grant.installSync` waits for the operation and returns the grant of the installed session. Its chains carry no
signature: the session is already enabled there, so the agent's operations use it from the start.

Enable from the owner's account when a session is too large for the agent's first operation (`EnableTooLarge`).
`Grant.install` sends the same operation and returns its hash without waiting.

## Sign typed data

The agent's account signs EIP-712 typed data with `signTypedData` when a `Policy.signTypedData` allows it. The
session must be enabled first. See [Control what it signs](./control-what-it-signs.md).

`signMessage` is not supported: Smart Sessions verifies typed data only.

## Options

| Option   | Default | Meaning                                                                  |
| -------- | ------- | ------------------------------------------------------------------------ |
| `grant`  |         | The grant to act under                                                   |
| `signer` |         | The session key's signer, or an array of them up to its threshold       |
| `lane`   | `0`     | The nonce lane, 0 to 65,535. See [Run operations in parallel](./run-operations-in-parallel.md) |
| `check`  | `true`  | Whether to check each operation and signature against the policies first |

See the [Grant reference](../../reference/grant.md) for `Grant.toAccount` and `Grant.toProvider`, the same account as
an EIP-1193 provider.

## Troubleshooting

### `GrantError` (`SignerMismatch`)

The signer isn't the session key the grant names, or there are fewer signers than its threshold. Pass the key
`grant.session.signer` names.

### `GrantError` (`ChainNotCovered`)

The client's chain isn't one of the grant's chains. Use a client on a chain the grant covers, or ask the owner for a
grant on that chain.

### `GrantError` (`EnableTooLarge`)

The first operation carries the whole session and would pass the 8,192 bytes bundlers accept. Have the owner enable
the session with `Grant.install`, or split the session into smaller ones.

### `PolicyViolationError` (`SessionNotEnabled`)

`signTypedData` ran before the session was enabled. Send the agent's first operation, or have the owner run
`Grant.install`.

### `PolicyViolationError` (`PaymasterNotAllowed`)

The operation uses a paymaster, and the session wasn't made with `sponsored: true`. Send without a paymaster, or ask
the owner for a sponsored session. See [Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md).

## Next steps

- [Check calls before sending](./check-calls-before-sending.md) Find out whether calls would pass, without a key.
- [Run operations in parallel](./run-operations-in-parallel.md) Send on several nonce lanes at once.
- [Track a grant](./track-a-grant.md) Read its state, budgets and history.
