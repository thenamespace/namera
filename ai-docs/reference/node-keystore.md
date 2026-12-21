# Keystore (node)

Key stores for Node (and Bun and Deno for files): an encrypted file per key, and the OS keychain.

```ts
import { Keystore } from "@namera-ai/sdk/node"
```

## Constructors

### file

`Since 2.0.0` `Experimental`

A store that keeps each key in an encrypted JSON file (Web3 Secret Storage) in a folder, on every curve. The folder
is created `0700` and each file `0600`.

**When to use**

Use with servers and agents that keep keys on disk across restarts.

```ts
export declare const file: (options: file.Options) => Store
```

```ts
import { Keystore } from "@namera-ai/sdk"
import { Keystore as NodeKeystore } from "@namera-ai/sdk/node"

const store = NodeKeystore.file({ path: "./keys", password: process.env.KEYS_PASSWORD! })
const key = await Keystore.create(store, { curve: "secp256k1", label: "agent-1" })
```

#### `file.Options`

The folder, the password, and the key derivation (`kdf`, scrypt by default).

| Name | Type | Description |
| --- | --- | --- |
| `path` | `string` |  |
| `password` | `string` |  |
| `kdf?` | `Kdf \| undefined` |  |

### osKeychain

`Since 2.0.0` `Experimental`

A store that keeps keys in the OS keychain (macOS Keychain, Windows Credential Manager, Linux Secret Service), on
every curve, through the optional `@napi-rs/keyring` package.

**Gotchas**

Install `@napi-rs/keyring` to use it. Without it, or without a keychain service (a Linux server without Secret
Service), every operation fails with `KeystoreError` (`Unavailable`).

```ts
export declare const osKeychain: (options: osKeychain.Options) => Store
```

```ts
import { Keystore } from "@namera-ai/sdk"
import { Keystore as NodeKeystore } from "@namera-ai/sdk/node"

const store = NodeKeystore.osKeychain({ service: "my-agent" })
const key = await Keystore.create(store, { curve: "secp256k1" })
```

#### `osKeychain.Options`

The keychain service the keys are stored under, such as your app's name.

| Name | Type | Description |
| --- | --- | --- |
| `service` | `string` |  |
