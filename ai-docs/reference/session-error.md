# SessionError

Failures describing a session: the problems Session.from found in its input, or Session.validate's errors when a session is refused.

```ts
import { SessionError } from "@namera-ai/sdk"
```

## Models

### Problem

`Since 2.0.0` `Experimental`

One problem with a session: a stable `code`, a sentence saying what is wrong, and the index of the policy it is
about, if any.

```ts
export interface Problem {
  readonly code: ProblemCode
  readonly message: string
  readonly policy?: number
}
```

### SessionErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind a `SessionError`.

```ts
export type SessionErrorReason = InvalidSession
```

## Errors

### InvalidSession

`Since 2.0.0` `Experimental`

The session can't be built or used as described. `problems` lists everything wrong at once.

```ts
export class InvalidSession extends Data.TaggedError("InvalidSession")<{
  readonly problems: ReadonlyArray<Problem>
}> {
  override get message(): string
  get hint(): string
}
```

### SessionErrorReason

`Since 2.0.0` `Experimental`

The class of a `SessionError`'s reason.

```ts
export declare const SessionErrorReason: typeof InvalidSession
```

### SessionError

`Since 2.0.0` `Experimental`

A session that can't be built or used. `reason` says what is wrong.

```ts
export class SessionError extends Data.TaggedError("SessionError")<{
  readonly reason: InvalidSession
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
import { Policy, Session, SessionError, SessionKey } from "@namera-ai/sdk"

const caught = (): unknown => {
  try {
    return Session.from({
      signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
      validUntil: "never",
      policies: [Policy.nativeTransfer({ to: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65" })]
    })
  } catch (error) {
    return error
  }
}
const error = caught() as SessionError.SessionError

SessionError.isSessionError(error) // => true
error.reason.problems[0]?.code // => "UNSAFE_REQUIRED"
```

## Guards

### isSessionError

`Since 2.0.0` `Experimental`

Checks whether a value is a `SessionError`, from any copy of the package.

```ts
export declare const isSessionError: (u: unknown) => u is SessionError
```

## Constructors

### invalidSession

`Since 2.0.0` `Experimental`

A `SessionError` for a list of problems.

```ts
export declare const invalidSession: (problems: ReadonlyArray<Problem>) => SessionError
```
