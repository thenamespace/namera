# Key

Keys as values: the public half of a key a Keystore holds, and its addresses on each chain namespace.

**Details**

Keys are stored by curve and addressed per chain namespace (CAIP-2), so one store can hold keys for every chain
Namera supports. Today `eip155` (EVM) addresses are supported for secp256k1 keys; `tron` and `solana` are reserved.

```ts
import { Key } from "@namera-ai/sdk"
```

## Models

### Curve

`Since 2.0.0` `Experimental`

A key's curve: `secp256k1` (EVM, later Tron), `ed25519` (later Solana) or `p256` (passkeys and WebCrypto).

```ts
export type Curve = Curve_
```

### Namespace

`Since 2.0.0` `Experimental`

A chain namespace (CAIP-2) a key may have an address on.

```ts
export type Namespace = internal.Namespace
```

### Key

`Since 2.0.0` `Experimental`

A key a store holds: its id and label, curve, public key (uncompressed for secp256k1 and p256, 32 bytes for
ed25519) and creation time in seconds. The private key never leaves the store.

```ts
export type Key = internal.Key
```

## Guards

### isKey

`Since 2.0.0` `Experimental`

Checks whether a value is a `Key`.

```ts
export declare const isKey: (u: unknown) => u is Key
```

## Getters

### address

`Since 2.0.0` `Experimental`

Returns the key's address on a chain namespace.

**Gotchas**

Throws `KeystoreError` (`CurveUnsupported`) for an `eip155` address of a key that is not secp256k1, and
(`NamespaceUnsupported`) for `tron` and `solana` until they are supported.

```ts
export function address(key: Key, namespace: Namespace): address.ReturnType
```

```ts
import { Key, Keystore } from "@namera-ai/sdk"

const store = Keystore.memory()
const key = await Keystore.create(store, { curve: "secp256k1" })
const address = Key.address(key, "eip155")
```

#### `address.ReturnType`

The address: checksummed hex on `eip155`.

```ts
export type ReturnType = `0x${string}`
```

#### `address.ErrorType`

The errors `Key.address` can throw.

```ts
export type ErrorType = KeystoreError.KeystoreError
```

### caip10

`Since 2.0.0` `Experimental`

Returns the key's CAIP-10 account id on a chain, such as `eip155:8453:0x…`.

**Gotchas**

Throws the same `KeystoreError`s as `Key.address`.

```ts
export function caip10(key: Key, chain: `${Namespace}:${string}`): string
```

#### `caip10.ErrorType`

The errors `Key.caip10` can throw.

```ts
export type ErrorType = KeystoreError.KeystoreError
```
