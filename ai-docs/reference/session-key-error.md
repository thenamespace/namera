# SessionKeyError

Failures describing a session key: an invalid signer address or passkey public key, no signers, more signers than the validator's config holds, a repeated signer, or a threshold outside 1 to the number of signers.

```ts
import { SessionKeyError } from "@namera-ai/sdk"
```

## Errors

### InvalidAddress

`Since 2.0.0` `Experimental`

A signer is not a 20-byte hex address, or its checksum is wrong.

```ts
export class InvalidAddress extends Data.TaggedError("InvalidAddress")<{
  readonly value: string
}> {
  override get message(): string
  get hint(): string
}
```

### InvalidPublicKey

`Since 2.0.0` `Experimental`

A passkey's public key is not an uncompressed P-256 key: 64 bytes (x ‖ y), or 65 starting with `0x04`.

```ts
export class InvalidPublicKey extends Data.TaggedError("InvalidPublicKey")<{
  readonly value: string
}> {
  override get message(): string
  get hint(): string
}
```

### NoSigners

`Since 2.0.0` `Experimental`

The session key has no signers.

```ts
export class NoSigners extends Data.TaggedError("NoSigners") {
  override get message(): string
  get hint(): string
}
```

### TooManySigners

`Since 2.0.0` `Experimental`

More signers than Smart Sessions keeps in a session validator's config (2,304 bytes): 115 ECDSA signers or 16
passkeys.

```ts
export class TooManySigners extends Data.TaggedError("TooManySigners")<{
  readonly signers: number
  readonly max: number
}> {
  override get message(): string
  get hint(): string
}
```

### DuplicateSigner

`Since 2.0.0` `Experimental`

A signer appears more than once.

```ts
export class DuplicateSigner extends Data.TaggedError("DuplicateSigner")<{
  readonly signer: `0x${string}`
}> {
  override get message(): string
  get hint(): string
}
```

### InvalidThreshold

`Since 2.0.0` `Experimental`

The threshold is not a whole number from 1 to the number of signers.

```ts
export class InvalidThreshold extends Data.TaggedError("InvalidThreshold")<{
  readonly threshold: number
  readonly signers: number
}> {
  override get message(): string
  get hint(): string
}
```

### SessionKeyError

`Since 2.0.0` `Experimental`

An invalid session key description. `reason` says what is wrong.

```ts
export class SessionKeyError extends Data.TaggedError("SessionKeyError")<{
  readonly reason: SessionKeyErrorReason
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
import { SessionKey, SessionKeyError } from "@namera-ai/sdk"

const caught = (): unknown => {
  try {
    return SessionKey.ecdsaThreshold({ threshold: 3, signers: ["0x0000000000000000000000000000000000000001"] })
  } catch (error) {
    return error
  }
}
const error = caught() as SessionKeyError.SessionKeyError

SessionKeyError.isSessionKeyError(error) // => true
error.reason._tag // => "InvalidThreshold"
error.metaMessages // => ["Hint: Use a whole threshold from 1 to 1."]
```

## Models

### SessionKeyErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind a `SessionKeyError`.

```ts
export type SessionKeyErrorReason = InvalidAddress | InvalidPublicKey | NoSigners | TooManySigners | DuplicateSigner | InvalidThreshold
```

## Guards

### isSessionKeyError

`Since 2.0.0` `Experimental`

Checks whether a value is a `SessionKeyError`, from any copy of the package.

```ts
export declare const isSessionKeyError: (u: unknown) => u is SessionKeyError
```
