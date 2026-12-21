# Use an EOA with EIP-7702

Turn an existing EOA into a Kernel 3.3 smart account at its own address with EIP-7702 and KernelAccount.fromEip7702, and know what changes for Namera sessions.

This guide makes an EOA's own address a Kernel 3.3 account, so the EOA keeps its address, its funds and its history.

`KernelAccount.fromEip7702` is `@stability experimental`.

## Prerequisites

- The EOA's private key in `OWNER_KEY`.
- ETH on the EOA's address on Base Sepolia, to pay for the first operation.
- A bundler that accepts EIP-7702 authorizations. See [Choose a bundler](./choose-a-bundler.md).

## What EIP-7702 does

EIP-7702 lets an EOA delegate its address to contract code. The EOA signs an **authorization** that names the code,
and once an operation carrying it is included, the address runs Kernel 3.3.

Nothing moves. The account's address is the EOA's address, and its balance and tokens stay where they are.

The SDK builds the authorization for you. viem asks the owner to sign it for the first operation, and stops once the
address is delegated.

## Build the account

```ts
// account.ts
import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })
export const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)

export const account = await KernelAccount.fromEip7702({ client, owner })

account.address === owner.address // => true
account.namera // => { type: "kernel", version: "3.3", entryPoint: "0.7", eip7702: true }
```

The owner must be a local key from `privateKeyToAccount`, because it signs the authorization. A passkey owner fails with
`AccountError` (`InvalidOptions`).

## Send the first operation

```ts
// delegate.ts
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

The first operation carries the authorization, and its inclusion delegates the address to Kernel 3.3. Later operations
carry no authorization.

With `sessions` (the default), the first operation also installs Smart Sessions before your calls run. Pass
`sessions: false` to leave it out, and install it later with
[Install Smart Sessions](./install-smart-sessions.md).

## Check the delegation

```ts
// detect.ts
import { SmartAccount } from "@namera-ai/sdk"

import { client, owner } from "./account.ts"

const detected = await SmartAccount.detect(client, { address: owner.address })
// => { type: "kernel", version: "3.3", eip7702: true, implementation: "0x…", sessionsInstalled: true }
```

`SmartAccount.detect` recognises the delegation from the code at the address. Before the first operation is included
it returns `undeployed`.

To reconnect to the account later, call `KernelAccount.fromEip7702` again, or `SmartAccount.fromAddress` with the
address and the same local key as `owner`.

## Caveats

> **The EOA's key still controls everything**
>
>   **Delegation doesn't retire the private key.** The key is the account's owner and can't be rotated or removed. Keep it
>   as safe as you kept the EOA's key before.

- **The owner can't change.** `SmartAccount.getOwners` reads the EOA's own key as the only owner, and `replaceOwner`
  fails with `AccountError` (`OperationNotSupported`). Rotating the key means moving to a new address.
- **No passkey owners.** An EIP-7702 account's owner is its own key. `SmartAccount.fromAddress` refuses a passkey for it.
- **No ERC-1271 before delegation.** Until the first operation is included, the account can't answer signature checks,
  so contracts can't verify its signatures yet.
- **Some bundlers refuse authorizations.** Etherspot's EntryPoint 0.7 endpoint rejects them. The bundler helpers refuse
  this combination before signing, with `CompatError` (`EIP7702_UNSUPPORTED`). Send the first operation through another
  bundler; Etherspot works once the address is delegated.

## Options

| Option     | Default | What it does                                    |
| ---------- | ------- | ----------------------------------------------- |
| `client`   |         | A viem client with a chain                      |
| `owner`    |         | The EOA's local key                             |
| `sessions` | `true`  | Install Smart Sessions in the first operation   |
| `version`  | `"3.3"` | The Kernel version. 3.3 is the only one         |

See [`KernelAccount`](../../reference/kernel-account.md) in the reference.

## Troubleshooting

### `CompatError` (`EIP7702_UNSUPPORTED`)

The bundler doesn't accept EIP-7702 authorizations on EntryPoint 0.7. Use another bundler for the first operation.

### `detect` returns `unsupported` for the EOA

The address already delegates to code other than Kernel 3.3, and `implementation` names it. Namera supports only Kernel
3.3, so this address can't be a Namera account as it is.

### `AccountError` (`InvalidOptions`) from `fromAddress`

The owner is not the account's own local key. An EIP-7702 account's owner is the key of its address.

## Next steps

- [Install Smart Sessions](./install-smart-sessions.md)
- [Create a session key](./create-a-session-key.md)
- [Create a grant](./create-a-grant.md)
- [Check compatibility](./check-compatibility.md)
