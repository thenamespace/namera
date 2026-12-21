# SerializationError

Failures reading a serialized Namera error (NameraError.fromJSON): input that isn't one, or a format version this SDK doesn't read.

```ts
import { SerializationError } from "@namera-ai/sdk"
```

## Errors

### Malformed

`Since 2.0.0` `Experimental`

The input is not a serialized Namera error: not an object, an unknown family or reason, or a field missing or of the
wrong type.

```ts
export class Malformed extends Data.TaggedError("Malformed")<{
  readonly detail: string
}> {
  override get message(): string
  get hint(): string
}
```

### VersionUnsupported

`Since 2.0.0` `Experimental`

The serialized error has a format version this SDK doesn't read.

```ts
export class VersionUnsupported extends Data.TaggedError("VersionUnsupported")<{
  readonly version: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### SerializationError

`Since 2.0.0` `Experimental`

A serialized Namera error that can't be read back. `reason` says why.

```ts
export class SerializationError extends Data.TaggedError("SerializationError")<{
  readonly reason: SerializationErrorReason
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
import { NameraError, SerializationError } from "@namera-ai/sdk"

const caught = (): unknown => {
  try {
    return NameraError.fromJSON({ _tag: "TeapotError" })
  } catch (error) {
    return error
  }
}
const error = caught() as SerializationError.SerializationError

SerializationError.isSerializationError(error) // => true
error.reason._tag // => "Malformed"
```

## Models

### SerializationErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind a `SerializationError`.

```ts
export type SerializationErrorReason = Malformed | VersionUnsupported
```

## Guards

### isSerializationError

`Since 2.0.0` `Experimental`

Checks whether a value is a `SerializationError`, from any copy of the package.

```ts
export declare const isSerializationError: (u: unknown) => u is SerializationError
```

## Constructors

### make

`Since 2.0.0` `Experimental`

A `SerializationError` for a reason.

```ts
export declare const make: (reason: SerializationErrorReason) => SerializationError
```
