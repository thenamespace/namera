# KeystoreError

Failures storing, reading or signing with keys, and using a key where its curve or chain is not supported.

```ts
import { KeystoreError } from "@namera-ai/sdk"
```

## Errors

### NotFound

`Since 2.0.0` `Experimental`

No key with this id is in the store.

```ts
export class NotFound extends Data.TaggedError("NotFound")<{
  readonly id: string
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### Locked

`Since 2.0.0` `Experimental`

The store could not decrypt the key: the password is wrong, or the stored data is damaged.

```ts
export class Locked extends Data.TaggedError("Locked")<{
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### CurveUnsupported

`Since 2.0.0` `Experimental`

The store or the operation does not support the key's curve.

```ts
export class CurveUnsupported extends Data.TaggedError("CurveUnsupported")<{
  readonly curve: "secp256k1" | "ed25519" | "p256"
  readonly supported?: ReadonlyArray<"secp256k1" | "ed25519" | "p256">
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### NamespaceUnsupported

`Since 2.0.0` `Experimental`

Addresses of this chain namespace are not supported yet.

```ts
export class NamespaceUnsupported extends Data.TaggedError("NamespaceUnsupported")<{
  readonly namespace: string
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### Unavailable

`Since 2.0.0` `Experimental`

The store's backend can't be used here or failed: a missing optional package, no OS keychain service, no IndexedDB,
or an error from a custom backend.

```ts
export class Unavailable extends Data.TaggedError("Unavailable")<{
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### InvalidDigest

`Since 2.0.0` `Experimental`

A digest to sign that is not 32 bytes of hex.

```ts
export class InvalidDigest extends Data.TaggedError("InvalidDigest")<{
  readonly digest: string
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### InvalidKey

`Since 2.0.0` `Experimental`

The store returned a public key that is not a valid key on its curve.

```ts
export class InvalidKey extends Data.TaggedError("InvalidKey")<{
  readonly id: string
  readonly curve: "secp256k1" | "ed25519" | "p256"
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### InvalidSignature

`Since 2.0.0` `Experimental`

The store returned a signature that is malformed or is not the key's signature of the digest.

```ts
export class InvalidSignature extends Data.TaggedError("InvalidSignature")<{
  readonly id: string
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### Unsupported

`Since 2.0.0` `Experimental`

The store does not support this operation, such as creating keys in a store whose keys are provisioned elsewhere.

```ts
export class Unsupported extends Data.TaggedError("Unsupported")<{
  readonly operation: "create" | "list" | "remove" | "toJson"
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### ApprovalRequired

`Since 2.0.0` `Experimental`

The signature waits for approval in the store's provider (a policy or a quorum), and was not given yet.

```ts
export class ApprovalRequired extends Data.TaggedError("ApprovalRequired")<{
  readonly requestId?: string
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### KeystoreError

`Since 2.0.0` `Experimental`

A failure storing, reading or signing with a key. `store` says which store, when one was involved; `reason` what
failed. Messages never include passwords or keys.

```ts
export class KeystoreError extends Data.TaggedError("KeystoreError")<{
  readonly store?: StoreRef
  readonly reason: KeystoreErrorReason
}> implements NameraError.Fields {
  readonly [TypeId]
  readonly [NameraErrorTypeId]
  override readonly cause
  get shortMessage(): string
  get details(): string | undefined
  get docsPath(): string | undefined
  get metaMessages(): ReadonlyArray<string>
  get version(): string
  override get message(): string
}
```

```ts
import { KeystoreError } from "@namera-ai/sdk"

const error = KeystoreError.notFound({ store: { type: "memory" }, id: "agent-1" })

error.reason._tag // => "NotFound"
error.shortMessage // => "No key agent-1 in the store"
error.metaMessages // => ["Store: memory", "Hint: List the store's keys with `Keystore.list`."]
```

## Models

### KeystoreErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind a `KeystoreError`.

```ts
export type KeystoreErrorReason = NotFound | Locked | CurveUnsupported | NamespaceUnsupported | InvalidDigest | InvalidKey | InvalidSignature | Unsupported | ApprovalRequired | Unavailable
```

### StoreRef

`Since 2.0.0` `Experimental`

The store a `KeystoreError` is about: its type, and the name a custom store was given (`Keystore.from`).

```ts
export interface StoreRef {
  readonly type: "memory" | "encryptedJson" | "file" | "osKeychain" | "webCrypto" | "custom"
  readonly name?: string | undefined
}
```

### Options

`Since 2.0.0` `Experimental`

The options every `KeystoreError` constructor accepts: the store, a detail for the message, and the underlying
failure.

```ts
export interface Options {
  readonly store?: StoreRef | undefined
  readonly detail?: string | undefined
  readonly cause?: unknown
}
```

## Guards

### isKeystoreError

`Since 2.0.0` `Experimental`

Checks whether a value is a `KeystoreError`, from any copy of the package.

```ts
export declare const isKeystoreError: (u: unknown) => u is KeystoreError
```

## Constructors

### notFound

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for a key id the store does not have.

```ts
export declare const notFound: (options: Options & {
  readonly id: string
}) => KeystoreError
```

### locked

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for a key the store could not decrypt.

```ts
export declare const locked: (options?: Options) => KeystoreError
```

### curveUnsupported

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for a curve the store or operation does not support. `supported` lists those it does.

```ts
export declare const curveUnsupported: (options: Options & {
  readonly curve: "secp256k1" | "ed25519" | "p256"
  readonly supported?: ReadonlyArray<"secp256k1" | "ed25519" | "p256"> | undefined
}) => KeystoreError
```

### namespaceUnsupported

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for a chain namespace whose addresses are not supported yet.

```ts
export declare const namespaceUnsupported: (options: Options & {
  readonly namespace: string
}) => KeystoreError
```

### invalidDigest

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for a digest that is not 32 bytes.

```ts
export declare const invalidDigest: (options: Options & {
  readonly digest: string
}) => KeystoreError
```

### unavailable

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for a store that can't be used here.

```ts
export declare const unavailable: (options?: Options) => KeystoreError
```

### invalidKey

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for a public key that is not valid on its curve.

```ts
export declare const invalidKey: (options: Options & {
  readonly id: string
  readonly curve: "secp256k1" | "ed25519" | "p256"
}) => KeystoreError
```

### invalidSignature

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for a signature that is malformed or does not verify against the key.

```ts
export declare const invalidSignature: (options: Options & {
  readonly id: string
}) => KeystoreError
```

### unsupported

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for an operation the store does not support.

```ts
export declare const unsupported: (options: Options & {
  readonly operation: "create" | "list" | "remove" | "toJson"
}) => KeystoreError
```

### approvalRequired

`Since 2.0.0` `Experimental`

Creates a `KeystoreError` for a signature that waits for approval in the store's provider. A backend fails with it
when the provider holds the request for a policy or a quorum; `requestId` names the request there.

```ts
export declare const approvalRequired: (options?: Options & {
  readonly requestId?: string | undefined
}) => KeystoreError
```
