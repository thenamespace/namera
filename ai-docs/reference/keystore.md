# Keystore

Key stores: where an agent's keys live and sign.

Private keys never leave the store; signatures come out.

**Details**

A store is a value; the module's functions act on it (`Keystore.create(store, …)`). `memory` and `encryptedJson` run
everywhere, `@namera-ai/sdk/node` adds files and the OS keychain, `@namera-ai/sdk/browser` adds WebCrypto, and
`from` wraps any other backend (a database, an HSM, a KMS). `toAccount` turns a key into a viem account.

**Gotchas**

ox has a `Keystore` module for the encrypted JSON format, which `encryptedJson` uses; import only one of them per
file, or rename one.

```ts
import { Keystore } from "@namera-ai/sdk"
```

## Models

### Keystore

`Since 2.0.0` `Experimental`

A key store. Create one with `memory`, `encryptedJson` or `from`, or with the Node and browser entries.

```ts
export type Keystore = internal.Store
```

### Kdf

`Since 2.0.0` `Experimental`

How `encryptedJson` derives its encryption key from the password: scrypt (the default, `n` 262144) or PBKDF2. Lower
the cost where key derivation is slow, such as Cloudflare Workers' free plan.

```ts
export type Kdf = encrypted.Kdf
```

### SignRequest

`Since 2.0.0` `Experimental`

What a digest given to a store's `sign` is of: a bare digest, or the message, typed data, transaction or EIP-7702
authorization `toAccount` hashed. The digest is what gets signed; the request is context for a store that logs or
asks for approval.

```ts
export type SignRequest = internal.SignRequest
```

## Guards

### isKeystore

`Since 2.0.0` `Experimental`

Checks whether a value is a `Keystore`.

```ts
export declare const isKeystore: (u: unknown) => u is Keystore
```

## Constructors

### memory

`Since 2.0.0` `Experimental`

A store that keeps keys in memory for the process's lifetime, on every curve.

**When to use**

Use when testing, or for short-lived agents: keys are lost when the process ends.

```ts
export declare const memory: () => Keystore
```

```ts
import { Keystore } from "@namera-ai/sdk"

const store = Keystore.memory()
const key = await Keystore.create(store, { curve: "secp256k1", label: "agent-1" })
const signature = await Keystore.sign(store, { id: key.id, digest: `0x${"11".repeat(32)}` })
```

### encryptedJson

`Since 2.0.0` `Experimental`

A store that encrypts each key with a password (Web3 Secret Storage), on every curve, in any runtime. Export it
with `toJson` and open the export again with `data`.

**Gotchas**

Throws `KeystoreError` (`Unavailable`) when `data` is not an export of this store. A wrong password shows when a
key is used: signing fails with `Locked`.

```ts
export function encryptedJson(options: encryptedJson.Options): Keystore
```

```ts
import { Keystore } from "@namera-ai/sdk"

const store = Keystore.encryptedJson({ password: "correct horse battery staple" })
await Keystore.create(store, { curve: "secp256k1" })
const data = await Keystore.toJson(store)

const reopened = Keystore.encryptedJson({ password: "correct horse battery staple", data })
```

#### `encryptedJson.Options`

The password, an export to open (`data`), and the key derivation (`kdf`).

| Name | Type | Description |
| --- | --- | --- |
| `password` | `string` |  |
| `data?` | `string \| undefined` |  |
| `kdf?` | `Kdf \| undefined` |  |

#### `encryptedJson.ErrorType`

The errors `Keystore.encryptedJson` can throw.

```ts
export type ErrorType = KeystoreError.KeystoreError
```

### from

`Since 2.0.0` `Experimental`

A store on your own backend: a database, an HSM, a KMS or a wallet provider.

**Details**

- `create`, `list` and `remove` are optional; a store without one fails it with `KeystoreError` (`Unsupported`).
  Keys provisioned elsewhere are used by id through `get`.
- Public keys may be uncompressed, compressed, raw `x ‖ y` or SubjectPublicKeyInfo DER (AWS KMS `GetPublicKey`), as
  hex. They are checked to be on the curve (`InvalidKey`) and returned uncompressed.
- `sign` signs the 32-byte digest as it is. Its signature may be 64 or 65 bytes or DER: it is normalized to a low `s`
  (and for secp256k1 a `v` recovered from the public key) and verified against the key (`InvalidSignature`).
- Every operation receives an `AbortSignal` that aborts when the caller's `signal` does; `sign` also receives the
  `SignRequest`. A provider that holds a signature for approval fails with `KeystoreError.approvalRequired`.
- A failure that is not a `KeystoreError` becomes one (`Unavailable`), with your error as cause. `name` names the
  store in errors.

```ts
export declare const from: (backend: from.Backend) => Keystore
```

```ts
import { Keystore } from "@namera-ai/sdk"

declare const kms: {
  readonly publicKey: (id: string) => Promise<`0x${string}`>
  readonly sign: (id: string, digest: `0x${string}`, signal: AbortSignal) => Promise<`0x${string}`>
}

const store = Keystore.from({
  name: "kms",
  curves: ["secp256k1"],
  get: async (id) => ({ id, label: undefined, curve: "secp256k1", publicKey: await kms.publicKey(id), createdAt: 0 }),
  sign: (id, digest, { signal }) => kms.sign(id, digest, signal)
})
```

#### `from.Backend`

The backend: a name for errors, the curves it supports and its operations. `create`, `list` and `remove` are
optional. `sign` signs a 32-byte digest as it is.

| Name | Type | Description |
| --- | --- | --- |
| `name?` | `string \| undefined` |  |
| `curves` | `ReadonlyArray<Curve>` |  |
| `create?` | `((options: { readonly curve: Curve readonly label?: string \| undefined }, context: Context) => Promise<Key>) \| undefined` |  |
| `get` | `(id: string, context: Context) => Promise<Key>` |  |
| `list?` | `((context: Context) => Promise<ReadonlyArray<Key>>) \| undefined` |  |
| `remove?` | `((id: string, context: Context) => Promise<void>) \| undefined` |  |
| `sign` | ``(id: string, digest: `0x${string}`, context: SignContext) => Promise<`0x${string}`>`` |  |

#### `from.Context`

What every backend operation receives: a signal that aborts when the caller stops waiting.

| Name | Type | Description |
| --- | --- | --- |
| `signal` | `AbortSignal` |  |

#### `from.SignContext`

What `sign` receives: the signal, and what the digest is of.

Extends `Context`.

| Name | Type | Description |
| --- | --- | --- |
| `request` | `SignRequest` |  |

## Mutations

### create

`Since 2.0.0` `Experimental`

Creates a key on a curve, and returns it.

```ts
export function create(store: Keystore, options: create.Options): Promise<Key>
```

#### `create.Options`

The curve, and a label to recognise the key by.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `curve` | `Curve` |  |
| `label?` | `string \| undefined` |  |

#### `create.ErrorType`

The errors `Keystore.create` can fail with.

```ts
export type ErrorType = KeystoreError.KeystoreError
```

### remove

`Since 2.0.0` `Experimental`

Removes a key from the store.

```ts
export function remove(store: Keystore, options: remove.Options): Promise<void>
```

#### `remove.Options`

The key's id.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `id` | `string` |  |

#### `remove.ErrorType`

The errors `Keystore.remove` can fail with.

```ts
export type ErrorType = KeystoreError.KeystoreError
```

## Getters

### get

`Since 2.0.0` `Experimental`

Returns a key by id.

```ts
export function get(store: Keystore, options: get.Options): Promise<Key>
```

#### `get.Options`

The key's id.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `id` | `string` |  |

#### `get.ErrorType`

The errors `Keystore.get` can fail with.

```ts
export type ErrorType = KeystoreError.KeystoreError
```

### list

`Since 2.0.0` `Experimental`

Returns every key in the store.

```ts
export function list(store: Keystore, options?: RunOptions): Promise<ReadonlyArray<Key>>
```

#### `list.ErrorType`

The errors `Keystore.list` can fail with.

```ts
export type ErrorType = KeystoreError.KeystoreError
```

## Signing

### sign

`Since 2.0.0` `Experimental`

Signs a 32-byte digest with a key, as it is: no hashing or prefixing. secp256k1 signatures are `r ‖ s ‖ v` (65
bytes), p256 `r ‖ s` (64 bytes), ed25519 64 bytes. A store whose `prehash` is `"sha256"` (WebCrypto) signs the
SHA-256 of the digest instead, which WebCrypto can't avoid.

**When to use**

Use to sign a digest you computed yourself. To sign messages, typed data or transactions, use `toAccount`.

```ts
export function sign(store: Keystore, options: sign.Options): Promise<`0x${string}`>
```

#### `sign.Options`

The key's id and the 32-byte digest.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `id` | `string` |  |
| `digest` | `` `0x${string}` `` |  |

#### `sign.ErrorType`

The errors `Keystore.sign` can fail with.

```ts
export type ErrorType = KeystoreError.KeystoreError
```

## Conversions

### toAccount

`Since 2.0.0` `Experimental`

Returns a viem account that signs with a secp256k1 key in the store: messages, typed data, transactions and
EIP-7702 authorizations. Use it as a session key, a smart account owner, or any viem signer.

```ts
export function toAccount(store: Keystore, options: toAccount.Options): Promise<LocalAccount>
```

```ts
import { Keystore } from "@namera-ai/sdk"

const store = Keystore.memory()
const key = await Keystore.create(store, { curve: "secp256k1" })
const account = await Keystore.toAccount(store, { id: key.id })
const signature = await account.signMessage({ message: "hello" })
```

#### `toAccount.Options`

The key's id.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `id` | `string` |  |

#### `toAccount.ErrorType`

The errors `Keystore.toAccount` can fail with: the key is missing, or not secp256k1.

```ts
export type ErrorType = KeystoreError.KeystoreError
```

### toJson

`Since 2.0.0` `Experimental`

Exports an `encryptedJson` store: its keys, still encrypted, as JSON to save and reopen with `encryptedJson({ data
})`.

```ts
export function toJson(store: Keystore, options?: RunOptions): Promise<string>
```

#### `toJson.ErrorType`

The errors `Keystore.toJson` can fail with: `Unavailable` for a store that is not `encryptedJson`.

```ts
export type ErrorType = KeystoreError.KeystoreError
```
