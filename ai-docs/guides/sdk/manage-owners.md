# Manage owners

Read a Namera Kernel smart account's owners with SmartAccount.getOwners, then add, remove or replace an owner and set how many passkeys must sign.

This guide reads who controls an account and changes it: adding, removing and replacing owners, and setting the
threshold.

The owner functions of `SmartAccount` are `@stability experimental`.

## Prerequisites

- A deployed Kernel 3.3 account and an owner that can sign for it. See [Create an account](./create-an-account.md).
- A bundler client for that account. See [Choose a bundler](./choose-a-bundler.md).

## What can change

A Kernel account has up to two owner validators: one for a key, one for passkeys. They follow different rules.

| Change            | Key validator                       | Passkey validator                           |
| ----------------- | ----------------------------------- | ------------------------------------------- |
| Add an owner      | No: it holds one key                | Yes, up to 16 passkeys                      |
| Remove an owner   | No: replace the key instead         | Yes, while the threshold stays reachable    |
| Replace an owner  | Yes: this is how you rotate the key | Yes                                         |
| Set the threshold | No: always 1                        | Yes, from 1 to the number of passkeys       |

A change the validator doesn't support fails before anything is sent, with `AccountError` (`OperationNotSupported`). To
add the other kind of owner, see [Add a passkey owner](./add-a-passkey-owner.md).

An EIP-7702 account's owner is its own key. It can't be replaced or removed.

## Read the owners

```ts
// owners.ts
import { SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })

const sets = await SmartAccount.getOwners(client, { address: process.env.ACCOUNT_ADDRESS as Hex })

for (const set of sets) {
  console.log(set.type, set.type === "key" ? set.owners : set.passkeys.map(({ publicKey }) => publicKey), set.threshold)
}
```

```txt
key [ '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' ] 1
passkey [ '0x4a1f…', '0x9c02…' ] 1
```

`SmartAccount.getOwners` returns one entry per owner validator. A `key` entry lists its owner's address; a `passkey`
entry lists each passkey's `credentialId`, `publicKey` and `requireUserVerification`.

An undeployed account returns an empty list: it has no owners on chain yet. An account that isn't Kernel 3.3 fails with
`AccountError` (`NotSupported`).

## Add a passkey

```ts
// add.ts
import { Bundler, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { createBundlerClient, toWebAuthnAccount } from "viem/account-abstraction"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })

export const laptop = toWebAuthnAccount({
  credential: { id: process.env.LAPTOP_CREDENTIAL_ID as string, publicKey: process.env.LAPTOP_PUBLIC_KEY as Hex }
})
export const phone = toWebAuthnAccount({
  credential: { id: process.env.PHONE_CREDENTIAL_ID as string, publicKey: process.env.PHONE_PUBLIC_KEY as Hex }
})

export const account = await SmartAccount.fromAddress({
  client,
  address: process.env.ACCOUNT_ADDRESS as Hex,
  owner: laptop
})
export const bundler = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

await SmartAccount.addOwnerSync(bundler, { owner: phone })
```

The bundler client's account signs the change, so it must be an owner. Here the laptop passkey adds the phone passkey.

Each owner function has three forms: `addOwner` returns the operation hash, `addOwnerSync` waits and returns the
receipt, and `addOwnerCalls` returns the calls to batch yourself. See
[Add a passkey owner](./add-a-passkey-owner.md#send-sync-or-calls).

## Set the threshold

```ts
// threshold.ts
import { SmartAccount } from "@namera-ai/sdk"

import { account, bundler, client } from "./add.ts"

await SmartAccount.setThresholdSync(bundler, { threshold: 2 })

const [set] = await SmartAccount.getOwners(client, { address: account.address })
set?.threshold // => 2
```

The threshold is how many passkeys sign each operation. It must be from 1 to the number of passkeys, or the call fails
with `AccountError` (`ThresholdUnreachable`).

From now on, build the account with as many passkeys as the threshold:
`SmartAccount.fromAddress({ client, address, owner: { passkeys: [laptop, phone], threshold: 2 } })`.

When the account has both a key and passkeys, say which threshold to set with `owners: "passkey"`. Without it the call
fails with `AccountError` (`InvalidOptions`).

## Remove a passkey

```ts
// remove.ts
import { Bundler, SmartAccount } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

import { account, client, laptop, phone } from "./add.ts"

// The account's threshold is 1 here, so the phone passkey signs alone.
const asPhone = await SmartAccount.fromAddress({ client, address: account.address, owner: phone })
const bundler = createBundlerClient({
  account: asPhone,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

await SmartAccount.removeOwnerSync(bundler, { owner: laptop })
```

A removed passkey can't sign for the account any more. Its operations fail validation.

The SDK refuses a removal that would leave fewer passkeys than the threshold, with `AccountError`
(`ThresholdUnreachable`). Lower the threshold first.

> **Removing the owner that signs can lock you out**
>
>   **An account with no owner you control can't be recovered.** Before removing an owner, check with `getOwners` that a
>   remaining owner is one you hold.

## Replace an owner

`replaceOwner` swaps one owner for another of the same kind in one operation. It is the only way to rotate a Kernel
account's key.

```ts
// rotate.ts
import { Bundler, KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const oldKey = privateKeyToAccount(process.env.OWNER_KEY as Hex)
const newKey = privateKeyToAccount(process.env.NEW_OWNER_KEY as Hex)

const account = await KernelAccount.from({ client, owner: oldKey })
const bundler = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

await SmartAccount.replaceOwnerSync(bundler, { owner: oldKey, with: newKey })

const rotated = await SmartAccount.fromAddress({ client, address: account.address, owner: newKey })
```

After the operation, the old key can't sign. Connect with `SmartAccount.fromAddress` and the new key, because the
account's address no longer follows from its owner.

Both owners must be the same kind: two keys or two passkeys. For passkeys, the SDK adds the new one before removing the
old, so the threshold stays reachable.

`owner` and `with` take a key as an account or its address, and a passkey as a WebAuthn account or any object with its
`publicKey`, such as an entry from `getOwners`.

## Troubleshooting

### `AccountError` (`OperationNotSupported`)

The change doesn't fit the validator: adding or removing a key, setting a key threshold, or any change on an undeployed
account. The message says which. To change the key, use `replaceOwner`.

### `AccountError` (`ThresholdUnreachable`)

The change would leave fewer passkeys than the threshold, or the threshold is outside 1 to the number of passkeys.
Adjust the threshold first.

### `AccountError` (`OwnerNotFound`) or (`OwnerExists`)

The owner to remove or replace isn't an owner of the account, or the owner to add already is one. Read the owners with
`getOwners`.

### `ChainError` (`Reverted`) from a `Sync` form

The operation was included but reverted. Check that the bundler client's account is an owner and signs with enough
passkeys for the threshold.

## Next steps

- [Add a passkey owner](./add-a-passkey-owner.md)
- [Install Smart Sessions](./install-smart-sessions.md)
- [Security checklist](./security-checklist.md)
