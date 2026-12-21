# GrantError

Failures reading or checking a grant: input that isn't a grant, a version this SDK doesn't read, an owner signature that doesn't verify, a chain the grant doesn't cover, digests that don't match its session, an agent signer that isn't its session key, a policy to remove that the session doesn't have (or whose removal would widen it), or a session too large to enable in the agent's first operation.

```ts
import { GrantError } from "@namera-ai/sdk"
```

## Errors

### Malformed

`Since 2.0.0` `Experimental`

The input is not a grant: not JSON or a token, missing fields, or a session that doesn't match its id.

```ts
export class Malformed extends Data.TaggedError("Malformed")<{
  readonly detail: string
  readonly recreate?: boolean | undefined
}> {
  override get message(): string
  get hint(): string
}
```

### VersionUnsupported

`Since 2.0.0` `Experimental`

The grant is of a version this SDK doesn't read.

```ts
export class VersionUnsupported extends Data.TaggedError("VersionUnsupported")<{
  readonly version: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### InvalidSignature

`Since 2.0.0` `Experimental`

The owner's signature on a chain doesn't verify for the account (ERC-1271, or ERC-6492 while undeployed).

```ts
export class InvalidSignature extends Data.TaggedError("InvalidSignature")<{
  readonly chain: `eip155:${number}`
}> {
  override get message(): string
  get hint(): string
}
```

### ChainNotCovered

`Since 2.0.0` `Experimental`

The grant doesn't cover the chain.

```ts
export class ChainNotCovered extends Data.TaggedError("ChainNotCovered")<{
  readonly chain: `eip155:${number}`
}> {
  override get message(): string
  get hint(): string
}
```

### DigestMismatch

`Since 2.0.0` `Experimental`

A chain's session digest differs from what the grant's session compiles to: the grant was altered.

```ts
export class DigestMismatch extends Data.TaggedError("DigestMismatch")<{
  readonly chain: `eip155:${number}`
}> {
  override get message(): string
  get hint(): string
}
```

### SignerMismatch

`Since 2.0.0` `Experimental`

The signer given to `Grant.toAccount` isn't the grant's session key: an account or passkey the session doesn't name,
or fewer of them than its threshold.

```ts
export class SignerMismatch extends Data.TaggedError("SignerMismatch")<{
  readonly detail: string
}> {
  override get message(): string
  get hint(): string
}
```

### PolicyNotFound

`Since 2.0.0` `Experimental`

A policy to remove from a grant's session isn't one of its policies.

```ts
export class PolicyNotFound extends Data.TaggedError("PolicyNotFound")<{
  readonly index: number
}> {
  override get message(): string
  get hint(): string
}
```

### RemovalWidens

`Since 2.0.0` `Experimental`

Removing a call policy from a session that keeps `Policy.anyCall` would widen it: the call would then go through
`anyCall`, without the removed policy's conditions.

```ts
export class RemovalWidens extends Data.TaggedError("RemovalWidens")<{
  readonly index: number
}> {
  override get message(): string
  get hint(): string
}
```

### EnableTooLarge

`Since 2.0.0` `Experimental`

The agent's first operation, which enables the session (ENABLE mode), would be larger than the 8,192 bytes
ERC-7562's LIM-010 lets into the shared mempool, so bundlers would refuse it. It carries the whole session: many
policies, actions or passkeys make it large. Refused before the session key signs.

```ts
export class EnableTooLarge extends Data.TaggedError("EnableTooLarge")<{
  readonly size: number
  readonly max: number
}> {
  override get message(): string
  get hint(): string
}
```

### UsageNotShared

`Since 2.0.0` `Experimental`

Renewing the grant would give the new session fresh budgets: limit `index` (`Policy.spend`, `value`, `rateLimit` or
`gas`) has no usage key, so its usage stays with the old session. Refused before anything is sent.

```ts
export class UsageNotShared extends Data.TaggedError("UsageNotShared")<{
  readonly index: number
}> {
  override get message(): string
  get hint(): string
}
```

### GrantError

`Since 2.0.0` `Experimental`

A grant that can't be read or doesn't check out. `reason` says what is wrong.

```ts
export class GrantError extends Data.TaggedError("GrantError")<{
  readonly reason: GrantErrorReason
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
import { Grant, GrantError } from "@namera-ai/sdk"

const caught = (): unknown => {
  try {
    return Grant.parse("not a grant")
  } catch (error) {
    return error
  }
}
const error = caught() as GrantError.GrantError

GrantError.isGrantError(error) // => true
error.reason._tag // => "Malformed"
```

## Models

### GrantErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind a `GrantError`.

```ts
export type GrantErrorReason = Malformed | VersionUnsupported | InvalidSignature | ChainNotCovered | DigestMismatch | SignerMismatch | PolicyNotFound | RemovalWidens | EnableTooLarge | UsageNotShared
```

## Guards

### isGrantError

`Since 2.0.0` `Experimental`

Checks whether a value is a `GrantError`, from any copy of the package.

```ts
export declare const isGrantError: (u: unknown) => u is GrantError
```

## Constructors

### make

`Since 2.0.0` `Experimental`

A `GrantError` for a reason.

```ts
export declare const make: (reason: GrantErrorReason) => GrantError
```
