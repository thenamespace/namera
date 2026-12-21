# Store keys safely

Keep an AI agent's session keys in a Namera Keystore: in memory, an encrypted file, the OS keychain or the browser, and sign with Keystore.toAccount.

This guide picks a key store for the agent's keys, creates a key in it, and signs with it.

`Keystore`, `Key` and the Node and browser stores are `@stability experimental`.

## Prerequisites

- `@namera-ai/sdk` and `viem` installed. See [Installation](./installation.md).
- For the OS keychain: the optional `@napi-rs/keyring` package.

## What a key store does

A **key store** holds private keys and signs with them. The private key never leaves the store: signatures come out,
and keys come out only as their public half.

A store is a value. The `Keystore` module's functions act on it: `Keystore.create(store, …)`, `Keystore.sign(store, …)`.
Every store works with the same functions.

## Choose a store

| Store                    | Import                     | Runs in           | Curves                         | Keys survive a restart |
| ------------------------ | -------------------------- | ----------------- | ------------------------------ | ---------------------- |
| `Keystore.memory`        | `@namera-ai/sdk`           | Everywhere        | secp256k1, p256, ed25519       | No                     |
| `Keystore.encryptedJson` | `@namera-ai/sdk`           | Everywhere        | secp256k1, p256, ed25519       | If you save `toJson`   |
| `Keystore.file`          | `@namera-ai/sdk/node`      | Node, Bun, Deno   | secp256k1, p256, ed25519       | Yes                    |
| `Keystore.osKeychain`    | `@namera-ai/sdk/node`      | Node              | secp256k1, p256, ed25519       | Yes                    |
| `Keystore.webCrypto`     | `@namera-ai/sdk/browser`   | Browsers          | p256                           | Yes                    |

- **Tests and short-lived agents:** `memory`. Keys are lost when the process ends.
- **Servers and long-running agents:** `file`, or `osKeychain` on a machine with a keychain service.
- **Serverless and edge runtimes:** `encryptedJson`, with the export saved where your runtime keeps secrets.
- **Your own backend** (a database, an HSM, a KMS): `Keystore.from`. See the
  [`Keystore` reference](../../reference/keystore.md).

A session key today is a secp256k1 key or a passkey. `webCrypto` holds only P-256 keys, which sign through a P-256
session validator that Namera adds after launch. Until then, keep a browser agent's session key in `encryptedJson`.

## Create a key

```ts
// store.ts
import { Key, Keystore } from "@namera-ai/sdk"
import { Keystore as NodeKeystore } from "@namera-ai/sdk/node"

export const store = NodeKeystore.file({ path: "./keys", password: process.env.KEYS_PASSWORD as string })

const key = await Keystore.create(store, { curve: "secp256k1", label: "checkout-agent" })

key.curve // => "secp256k1"
key.label // => "checkout-agent"
Key.address(key, "eip155") // => the key's checksummed EVM address
```

`Keystore.create` generates the key inside the store and returns a `Key`: its `id`, `label`, `curve`, `publicKey` and
`createdAt` in seconds.

`file` keeps each key in its own encrypted JSON file (Web3 Secret Storage) in the folder. It creates the folder with mode
`0700` and each file with `0600`.

## Find keys again

```ts
// find.ts
import { Keystore } from "@namera-ai/sdk"

import { store } from "./store.ts"

const keys = await Keystore.list(store)
const agentKey = keys.find((key) => key.label === "checkout-agent")

const sameKey = await Keystore.get(store, { id: agentKey?.id ?? "" })
```

`Keystore.list` returns every key in the store. `Keystore.get` returns one by `id`, and fails with `KeystoreError`
(`NotFound`) for an id the store doesn't have.

Labels are for you. Look keys up by `id` in code, and save the id with the agent's configuration.

`Keystore.remove(store, { id })` deletes a key. A removed key can't be recovered.

## Sign

Most of the time, turn the key into a viem account and let viem sign:

```ts
// sign.ts
import { Keystore } from "@namera-ai/sdk"

import { store } from "./store.ts"

const [key] = await Keystore.list(store)
const account = await Keystore.toAccount(store, { id: key?.id ?? "" })

const signature = await account.signMessage({ message: "hello" })
```

`Keystore.toAccount` returns a viem local account that signs messages, typed data, transactions and EIP-7702
authorizations. Pass it as the `signer` of `Grant.toAccount`, or as an account's owner.

Only secp256k1 keys become accounts. Any other curve fails with `KeystoreError` (`CurveUnsupported`).

`Keystore.sign(store, { id, digest })` signs a 32-byte digest you computed yourself, as it is: no hashing or prefixing.
Use it only when you need a raw signature.

## The other stores

**`memory`** needs no options:

```ts
// memory.ts
import { Keystore } from "@namera-ai/sdk"

const store = Keystore.memory()
const key = await Keystore.create(store, { curve: "secp256k1" })
```

**`encryptedJson`** encrypts each key with a password and runs in any runtime. Export it with `Keystore.toJson`, and open
the export again with `data`:

```ts
// encrypted.ts
import { Keystore } from "@namera-ai/sdk"

const password = process.env.KEYS_PASSWORD as string

const store = Keystore.encryptedJson({ password })
await Keystore.create(store, { curve: "secp256k1" })
const data = await Keystore.toJson(store)

const reopened = Keystore.encryptedJson({ password, data })
```

The export holds the keys still encrypted. A wrong password shows only when a key is used: signing fails with
`KeystoreError` (`Locked`).

The password is stretched with scrypt by default. Where that is slow, such as Cloudflare Workers' free plan, lower the
cost with `kdf: { type: "scrypt", n }` or use `kdf: { type: "pbkdf2", iterations }`. `file` takes the same `kdf`.

**`osKeychain`** keeps keys in the macOS Keychain, Windows Credential Manager or the Linux Secret Service, under the
service name you give:

```ts
// keychain.ts
import { Keystore } from "@namera-ai/sdk"
import { Keystore as NodeKeystore } from "@namera-ai/sdk/node"

const store = NodeKeystore.osKeychain({ service: "checkout-agent" })
const key = await Keystore.create(store, { curve: "secp256k1" })
```

Install `@napi-rs/keyring` to use it. Without the package, or on a machine without a keychain service, every operation
fails with `KeystoreError` (`Unavailable`).

**`webCrypto`** keeps non-extractable P-256 keys in IndexedDB. No script on the page, Namera included, can read the
private key:

```ts
// browser.ts
import { Keystore } from "@namera-ai/sdk"
import { Keystore as BrowserKeystore } from "@namera-ai/sdk/browser"

const store = BrowserKeystore.webCrypto()
const key = await Keystore.create(store, { curve: "p256", label: "session" })
```

WebCrypto hashes what it signs with SHA-256, so `Keystore.sign` returns a signature of the SHA-256 of the digest. The
database is `"namera-keys"` unless you pass `database`.

> **A leaked session key can act until you revoke**
>
>   **Anyone holding the session key can do everything its session allows.** Keep it in a store that encrypts it, never
>   in source code or logs, and revoke the grant as soon as a key may have leaked. See
>   [Revoke a grant](./revoke-a-grant.md).

## Troubleshooting

### `KeystoreError` (`Locked`)

The store was opened with the wrong password. Open it again with the password it was created with.

### `KeystoreError` (`Unavailable`)

The store can't run here: `osKeychain` without `@napi-rs/keyring` or a keychain service, or `encryptedJson` given
`data` that isn't one of its exports.

### `KeystoreError` (`CurveUnsupported`)

The store doesn't hold that curve, such as secp256k1 in `webCrypto`, or `toAccount` got a key that isn't secp256k1.

### `KeystoreError` (`NotFound`)

No key has that id in this store. List the keys with `Keystore.list`.

## Next steps

- [Create a session key](./create-a-session-key.md)
- [Act as the agent](./act-as-the-agent.md)
- [Security checklist](./security-checklist.md)
