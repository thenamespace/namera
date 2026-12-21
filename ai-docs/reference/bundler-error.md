# BundlerError

Failures from a bundler: it rejected the user operation (an EntryPoint AAxx code, decoded revert data), it doesn't support a method, or it dropped the operation before including it.

```ts
import { BundlerError } from "@namera-ai/sdk"
```

## Errors

### Rejected

`Since 2.0.0` `Experimental`

The bundler rejected the user operation. `code` is its JSON-RPC error code, `aa` the EntryPoint's code (`AA23`,
…) when it gave one, `data` the revert data, and `revert` the decoded error (`PolicyViolation(SpendPolicy)`) when
Namera knows it.

```ts
export class Rejected extends Data.TaggedError("Rejected")<{
  readonly code: number
  readonly aa?: string
  readonly data?: `0x${string}`
  readonly revert?: string
  readonly detail?: string
}> {
  override get message(): string
  get hint(): string
}
```

### Unsupported

`Since 2.0.0` `Experimental`

The bundler doesn't support a JSON-RPC method Namera or viem called.

```ts
export class Unsupported extends Data.TaggedError("Unsupported")<{
  readonly method: string
  readonly detail?: string
}> {
  override get message(): string
  get hint(): string
}
```

### Dropped

`Since 2.0.0` `Experimental`

The bundler accepted the user operation and never included it, or it wasn't included in time. `hash` is the
operation's hash, when known.

```ts
export class Dropped extends Data.TaggedError("Dropped")<{
  readonly hash?: `0x${string}`
  readonly detail?: string
}> {
  override get message(): string
  get hint(): string
}
```

### BundlerError

`Since 2.0.0` `Experimental`

A failure from a bundler. `reason` says which; `vendor` and `url` say where, when known. `url` never includes
credentials.

```ts
export class BundlerError extends Data.TaggedError("BundlerError")<{
  readonly vendor?: string
  readonly url?: string
  readonly reason: BundlerErrorReason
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
import { BundlerError } from "@namera-ai/sdk"

const error = BundlerError.rejected({ code: -32500, aa: "AA21", vendor: "pimlico" })

error instanceof BundlerError.BundlerError && error.reason._tag === "Rejected" // => true
error.shortMessage // => "The bundler rejected the user operation with AA21"
error.metaMessages[0] // => "Bundler: pimlico"
```

## Models

### BundlerErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind a `BundlerError`.

```ts
export type BundlerErrorReason = Rejected | Unsupported | Dropped
```

### Options

`Since 2.0.0` `Experimental`

The options every `BundlerError` constructor accepts: the bundler's vendor and endpoint (stored without
credentials), and a detail for the message (the bundler's own words).

```ts
export interface Options {
  readonly vendor?: string | undefined
  readonly url?: string | undefined
  readonly detail?: string | undefined
}
```

## Guards

### isBundlerError

`Since 2.0.0` `Experimental`

Checks whether a value is a `BundlerError`, from any copy of the package.

```ts
export declare const isBundlerError: (u: unknown) => u is BundlerError
```

## Constructors

### rejected

`Since 2.0.0` `Experimental`

Creates a `BundlerError` for a rejected user operation.

```ts
export declare const rejected: (options: Options & {
  readonly code: number
  readonly aa?: string | undefined
  readonly data?: `0x${string}` | undefined
  readonly revert?: string | undefined
}) => BundlerError
```

### unsupported

`Since 2.0.0` `Experimental`

Creates a `BundlerError` for a method the bundler doesn't support.

```ts
export declare const unsupported: (options: Options & {
  readonly method: string
}) => BundlerError
```

### dropped

`Since 2.0.0` `Experimental`

Creates a `BundlerError` for a user operation that wasn't included.

```ts
export declare const dropped: (options?: Options & {
  readonly hash?: `0x${string}` | undefined
}) => BundlerError
```
