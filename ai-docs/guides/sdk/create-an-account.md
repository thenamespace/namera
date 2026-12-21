# Create an account

Build a Kernel 3.3 smart account for Namera with KernelAccount.from, owned by a key or passkeys, read its counterfactual address, or connect to one.

This guide builds the owner's account, first with a key and then with a passkey, and connects to an account created
elsewhere.

`KernelAccount` and `SmartAccount` are `@stability experimental`: their API can change in a minor release.

## Prerequisites

- `@namera-ai/sdk` and `viem` installed. See [Installation](./installation.md).
- An owner private key in `OWNER_KEY`, or a passkey for the passkey owner.
- A bundler API key in `PIMLICO_API_KEY` to send the first operation. See [Choose a bundler](./choose-a-bundler.md).

## Build an account owned by a key

```ts
// account.ts
import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })
export const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)

export const account = await KernelAccount.from({ client, owner })

account.namera // => { type: "kernel", version: "3.3", entryPoint: "0.7", eip7702: false }
```

`KernelAccount.from` returns viem's `SmartAccount`, so viem's bundler client, paymasters and wagmi use it unchanged.
The read-only `namera` field records the account's type and version.

The **owner** is the key that controls the account. It can be a local key (`privateKeyToAccount`) or a JSON-RPC wallet
account, such as `{ type: "json-rpc", address }`, which signs through the client.

The client must name a chain. A client without one fails with `AccountError` (`InvalidOptions`).

## Read the counterfactual address

`account.address` exists before anything is on chain. The SDK computes it offline from three inputs: the owner, `index`
and `sessions`.

```ts
// address.ts
import { KernelAccount } from "@namera-ai/sdk"

import { client, owner } from "./account.ts"

const first = await KernelAccount.from({ client, owner })
const second = await KernelAccount.from({ client, owner, index: 1n })
const withoutSessions = await KernelAccount.from({ client, owner, sessions: false })

first.address === second.address // => false
first.address === withoutSessions.address // => false
```

`index` is the counterfactual salt, `0n` by default. Use another index to give one owner several accounts.

The same owner, `index` and `sessions` give the same address on every chain. Fund that address before the first
operation, or pay its gas with a paymaster.

> **Changing sessions changes the address**
>
>   `sessions: false` gives a different address from the default. Build the account with the same options every time, or
>   you will send to an address nobody deploys.

## Deploy it with the first operation

The account deploys in its first operation. The operation carries the factory call, and Kernel's factory deploys the
account before running your calls.

```ts
// deploy.ts
import { Bundler } from "@namera-ai/sdk"
import { zeroAddress } from "viem"
import { createBundlerClient } from "viem/account-abstraction"

import { account, client } from "./account.ts"

const bundler = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const hash = await bundler.sendUserOperation({ calls: [{ to: zeroAddress, value: 0n }] })
const { success } = await bundler.waitForUserOperationReceipt({ hash })

success // => true
```

With `sessions` (the default), the deployment also installs Smart Sessions, with SessionHook bound to it. An agent's
first operation then needs no separate owner transaction. See [Install Smart Sessions](./install-smart-sessions.md).

You don't have to deploy the account yourself. A grant made for an undeployed account carries its deployment, and the
agent's first operation deploys it.

The account signs messages and typed data before and after deployment. viem's `verifyMessage` and `verifyTypedData`
accept both.

## Use a passkey as the owner

A passkey owner is viem's WebAuthn account. The account verifies it through Namera's `WebAuthnValidator`, with the P-256
precompile where the chain has one.

```ts
// passkey-account.ts
import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { createWebAuthnCredential, toWebAuthnAccount } from "viem/account-abstraction"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })

const credential = await createWebAuthnCredential({ name: "Treasury" })
const passkey = toWebAuthnAccount({ credential })

export const account = await KernelAccount.from({ client, owner: passkey })
```

`createWebAuthnCredential` runs in a browser and prompts the user. Store `credential.id` and `credential.publicKey`: you
need both to rebuild the passkey with `toWebAuthnAccount` in later sessions.

The passkey's public key decides the address, as a key's address does. The account signs every operation with one
passkey prompt.

Several passkeys can own one account. Pass `{ passkeys, threshold }`, with up to 16 passkeys:

```ts
// passkeys-account.ts
import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { toWebAuthnAccount } from "viem/account-abstraction"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })

const laptop = toWebAuthnAccount({
  credential: { id: process.env.LAPTOP_CREDENTIAL_ID as string, publicKey: process.env.LAPTOP_PUBLIC_KEY as Hex }
})
const phone = toWebAuthnAccount({
  credential: { id: process.env.PHONE_CREDENTIAL_ID as string, publicKey: process.env.PHONE_PUBLIC_KEY as Hex }
})

export const account = await KernelAccount.from({ client, owner: { passkeys: [laptop, phone], threshold: 2 } })
```

`threshold` is how many of the passkeys sign each operation, 1 by default. With `threshold: 2`, both passkeys sign
every operation the owner sends.

The account signs with the passkeys you pass. To sign with a subset later, rebuild it with
`SmartAccount.fromAddress`, as in step 5.

## Connect to an existing account

`SmartAccount.fromAddress` connects to a Kernel 3.3 account that is already deployed, by its address and its owner. It
works for accounts other SDKs created, such as ZeroDev's.

```ts
// existing.ts
import { SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
const address = process.env.ACCOUNT_ADDRESS as Hex

const detected = await SmartAccount.detect(client, { address })
// => { type: "kernel", version: "3.3", eip7702: false, implementation: "0x…", sessionsInstalled: false }

const account = await SmartAccount.fromAddress({ client, address, owner })
```

`SmartAccount.detect` reads what an address holds without an owner. The result's `type` is `kernel` for a Kernel 3.3
account, deployed or through EIP-7702, `unsupported` for any other code, and `undeployed` when there is no code.

For a `kernel` result, `sessionsInstalled` says whether Smart Sessions is installed. An account another SDK created has
none unless someone installed it. Install it before granting sessions: see
[Install Smart Sessions](./install-smart-sessions.md).

`SmartAccount.fromAddress` takes a key, one passkey, `{ passkeys, threshold }`, or `owners` as a list. Passkey owners
work only for accounts that are not EIP-7702.

## Options

| Option     | Default | What it does                                                                       |
| ---------- | ------- | ---------------------------------------------------------------------------------- |
| `client`   |         | A viem client with a chain                                                         |
| `owner`    |         | A local key, a JSON-RPC wallet account, a passkey, or `{ passkeys, threshold }`    |
| `index`    | `0n`    | The counterfactual salt                                                            |
| `sessions` | `true`  | Install Smart Sessions in the deploying operation. Part of the address             |
| `address`  |         | Use this address instead of the counterfactual one                                 |
| `version`  | `"3.3"` | The Kernel version. 3.3 is the only one                                            |

See [`KernelAccount`](../../reference/kernel-account.md#from) and [`SmartAccount`](../../reference/smart-account.md)
in the reference.

## Troubleshooting

### `AccountError` (`NotSupported`) from `fromAddress`

The address has no code, or holds an account other than Kernel 3.3. Run `SmartAccount.detect`: `undeployed` means you
should build it with `KernelAccount.from` instead, and `unsupported` names the implementation it found.

### `AccountError` (`InvalidOptions`)

The options can't describe an account. Common causes are a client without a chain, a passkey threshold outside 1 to the
number of passkeys, more than 16 passkeys, or a passkey owner for an EIP-7702 account.

### `AccountError` (`SigningFailed`)

The owner rejected the request or failed to sign, for example when the user dismisses the passkey prompt. The owner's
own error is the reason's `cause`.

## Next steps

- [Use an EOA with EIP-7702](./use-an-eoa-with-eip-7702.md)
- [Add a passkey owner](./add-a-passkey-owner.md)
- [Create a session key](./create-a-session-key.md)
- [Create a grant](./create-a-grant.md)
