# Add a passkey owner

Add a passkey as an owner of a Namera Kernel smart account with SmartAccount.addOwnerValidator or addOwner, then sign operations with WebAuthnValidator.

This guide adds a passkey as an owner of a deployed account, then sends an operation the passkey signs.

The owner functions of `SmartAccount` are `@stability experimental`.

## Prerequisites

- A deployed Kernel 3.3 account and its current owner. See [Create an account](./create-an-account.md).
- A passkey: viem's WebAuthn account, from `createWebAuthnCredential` and `toWebAuthnAccount`.
- A bundler. See [Choose a bundler](./choose-a-bundler.md).

## Pick the function

A Kernel account has an owner **validator** for each kind of owner: one for its key, one for its passkeys. Which function
you call depends on whether the account already has passkey owners.

| The account has   | Call                               | It does                                                  |
| ----------------- | ---------------------------------- | -------------------------------------------------------- |
| A key, no passkey | `SmartAccount.addOwnerValidator`   | Installs `WebAuthnValidator` with the passkey            |
| Passkeys          | `SmartAccount.addOwner`            | Adds the passkey to the ones `WebAuthnValidator` holds   |

Calling the other one fails before anything is sent, with `AccountError` (`OperationNotSupported`). The error's
message names the function to use.

An EIP-7702 account can't have a passkey owner: its owner is its own key. See
[Use an EOA with EIP-7702](./use-an-eoa-with-eip-7702.md).

## Add a passkey to an account owned by a key

```ts
// add-passkey.ts
import { Bundler, KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { createBundlerClient, createWebAuthnCredential, toWebAuthnAccount } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
const account = await KernelAccount.from({ client, owner })

const credential = await createWebAuthnCredential({ name: "Treasury" })
export const passkey = toWebAuthnAccount({ credential })

const bundler = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const receipt = await SmartAccount.addOwnerValidatorSync(bundler, { owner: passkey })

receipt.status // => "success"
```

The current owner, the key, signs the operation. The bundler client's account must be one the SDK built.

`addOwnerValidator` installs `WebAuthnValidator` next to the account's root validator and lets it validate `execute`.
The key stays an owner, so either one can now sign.

To add several passkeys at once, pass `{ passkeys, threshold }` as `owner`. An account holds up to 16 passkeys.

## Sign with the passkey

The account you built signs with its key. To sign with the passkey, connect to the same address with the passkey as the
owner.

```ts
// as-passkey.ts
import { Bundler, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex, zeroAddress } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { baseSepolia } from "viem/chains"

import { passkey } from "./add-passkey.ts"

const client = createPublicClient({ chain: baseSepolia, transport: http() })

const account = await SmartAccount.fromAddress({
  client,
  address: process.env.ACCOUNT_ADDRESS as Hex,
  owner: passkey
})

const bundler = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const hash = await bundler.sendUserOperation({ calls: [{ to: zeroAddress, value: 0n }] })
```

`SmartAccount.fromAddress` finds which validator holds the passkey and signs through it. The user sees one passkey
prompt per operation.

Passkey owners must assert user verification (a biometric or a PIN). The SDK registers every owner passkey that way.

## Add a passkey to an account that has passkeys

```ts
// add-second-passkey.ts
import { Bundler, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { createBundlerClient, toWebAuthnAccount } from "viem/account-abstraction"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })

const laptop = toWebAuthnAccount({
  credential: { id: process.env.LAPTOP_CREDENTIAL_ID as string, publicKey: process.env.LAPTOP_PUBLIC_KEY as Hex }
})
const phone = toWebAuthnAccount({
  credential: { id: process.env.PHONE_CREDENTIAL_ID as string, publicKey: process.env.PHONE_PUBLIC_KEY as Hex }
})

const account = await SmartAccount.fromAddress({
  client,
  address: process.env.ACCOUNT_ADDRESS as Hex,
  owner: laptop
})
const bundler = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const receipt = await SmartAccount.addOwnerSync(bundler, { owner: phone })

receipt.status // => "success"
```

The laptop passkey signs, and the phone passkey becomes an owner. The threshold doesn't change: with a threshold of 1,
either passkey can now sign alone.

To need both, raise the threshold. See [Manage owners](./manage-owners.md).

## Send, Sync or Calls

Every owner function comes in three forms. They build the same calls.

| Form                        | Takes             | Returns                         | Use it when                                    |
| --------------------------- | ----------------- | ------------------------------- | ---------------------------------------------- |
| `addOwner`                  | A bundler client  | The operation hash              | You track inclusion yourself                   |
| `addOwnerSync`              | A bundler client  | The transaction receipt         | You want to wait until it is included          |
| `addOwnerCalls`             | The account       | The calls, unsent               | You batch them with other calls                |

`addOwnerValidator`, `addOwnerValidatorSync` and `addOwnerValidatorCalls` follow the same pattern.

The `Sync` form fails with `ChainError` (`Reverted`) when the operation is included but reverts. The plain form returns
as soon as the bundler accepts the operation, so check the receipt yourself.

The `Calls` form sends nothing. Use it to put the change in one operation with other calls:

```ts
// batch.ts
import { Bundler, KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { createBundlerClient, toWebAuthnAccount } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
// A deployed account built without Smart Sessions
const account = await KernelAccount.from({ client, owner, sessions: false })

const passkey = toWebAuthnAccount({
  credential: { id: process.env.PASSKEY_CREDENTIAL_ID as string, publicKey: process.env.PASSKEY_PUBLIC_KEY as Hex }
})

const calls = [
  ...(await SmartAccount.addOwnerValidatorCalls(account, { owner: passkey })),
  ...SmartAccount.installSessionsCalls(account)
]

const bundler = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})
const hash = await bundler.sendUserOperation({ calls })
```

The `Calls` form reads the account's owners from the chain, so it checks the change before you send it. The account
must be deployed.

## Troubleshooting

### `AccountError` (`OperationNotSupported`) with "it is not deployed yet"

The owner functions read the account's owners from the chain, and an undeployed account has none yet. Send its first
operation, then add the passkey. To start with a passkey, build the account with one. See
[Create an account](./create-an-account.md).

### `AccountError` (`OperationNotSupported`) with "it already has passkey owners"

You called `addOwnerValidator` on an account with passkeys. Call `addOwner` instead.

### `AccountError` (`OwnerExists`)

The passkey is already an owner of the account.

### `AccountError` (`NotSupported`) with "the bundler client has no Namera account"

The bundler client's account wasn't built by the SDK. Build it with `KernelAccount.from` or `SmartAccount.fromAddress`.

## Next steps

- [Manage owners](./manage-owners.md)
- [Use a passkey as a session key](./use-a-passkey-as-a-session-key.md)
- [Create a grant](./create-a-grant.md)
