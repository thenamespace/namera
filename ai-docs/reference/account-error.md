# AccountError

Failures building or using a smart account: an unsupported account, Smart Sessions missing, an owner that could not sign, invalid options, a chain the account doesn't match, or an owner change the account can't make.

```ts
import { AccountError } from "@namera-ai/sdk"
```

## Errors

### NotSupported

`Since 2.0.0` `Experimental`

The account is not a supported implementation or version. `implementation` is the implementation found on chain,
when there is one.

```ts
export class NotSupported extends Data.TaggedError("NotSupported")<{
  readonly implementation?: `0x${string}`
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### SessionsNotInstalled

`Since 2.0.0` `Experimental`

The account does not have Smart Sessions installed as a validator.

```ts
export class SessionsNotInstalled extends Data.TaggedError("SessionsNotInstalled")<{
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### SigningFailed

`Since 2.0.0` `Experimental`

The owner rejected or failed to produce a signature.

```ts
export class SigningFailed extends Data.TaggedError("SigningFailed")<{
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### InvalidOptions

`Since 2.0.0` `Experimental`

The options cannot describe a valid account, such as a threshold above the number of owners or a client without
a chain.

```ts
export class InvalidOptions extends Data.TaggedError("InvalidOptions")<{
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### ChainMismatch

`Since 2.0.0` `Experimental`

The account was used on a chain other than the one it was built for.

```ts
export class ChainMismatch extends Data.TaggedError("ChainMismatch")<{
  readonly expected: number
  readonly actual: number
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### OwnerNotFound

`Since 2.0.0` `Experimental`

The owner to remove or replace is not an owner of the account.

```ts
export class OwnerNotFound extends Data.TaggedError("OwnerNotFound")<{
  readonly owner: `0x${string}`
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### OwnerExists

`Since 2.0.0` `Experimental`

The owner to add already owns the account.

```ts
export class OwnerExists extends Data.TaggedError("OwnerExists")<{
  readonly owner: `0x${string}`
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### ThresholdUnreachable

`Since 2.0.0` `Experimental`

The change would leave fewer owners than must sign, such as removing the last owner or a threshold above the
number of owners.

```ts
export class ThresholdUnreachable extends Data.TaggedError("ThresholdUnreachable")<{
  readonly threshold: number
  readonly owners: number
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### OperationNotSupported

`Since 2.0.0` `Experimental`

The account can't make this change, such as adding a second key to Kernel's single-key validator, or changing the
owners of an account that isn't deployed yet.

```ts
export class OperationNotSupported extends Data.TaggedError("OperationNotSupported")<{
  readonly operation: string
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### AccountError

`Since 2.0.0` `Experimental`

A failure building or using a smart account. `account` says which account, `reason` what failed.

```ts
export class AccountError extends Data.TaggedError("AccountError")<{
  readonly account: AccountRef
  readonly reason: AccountErrorReason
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
import { AccountError } from "@namera-ai/sdk"

const error = AccountError.invalidOptions({ account: { type: "kernel" }, detail: "the client has no chain" })

error.reason._tag // => "InvalidOptions"
error.shortMessage // => "The account options are invalid: the client has no chain"
error.metaMessages // => ["Account: kernel", "Hint: Fix the option the message names."]
```

## Models

### AccountErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind an `AccountError`.

```ts
export type AccountErrorReason = NotSupported | SessionsNotInstalled | SigningFailed | InvalidOptions | ChainMismatch | OwnerNotFound | OwnerExists | ThresholdUnreachable | OperationNotSupported
```

### AccountRef

`Since 2.0.0` `Experimental`

The account an `AccountError` is about: its type (`kernel`, or `unknown` before detection) and address.

```ts
export interface AccountRef {
  readonly type: "kernel" | "unknown"
  readonly address?: `0x${string}`
}
```

### Options

`Since 2.0.0` `Experimental`

The options every `AccountError` constructor accepts: the account, a detail for the message, and the underlying
failure.

```ts
export interface Options {
  readonly account: AccountRef
  readonly detail?: string | undefined
  readonly cause?: unknown
}
```

## Guards

### isAccountError

`Since 2.0.0` `Experimental`

Checks whether a value is an `AccountError`, from any copy of the package.

```ts
export declare const isAccountError: (u: unknown) => u is AccountError
```

## Constructors

### notSupported

`Since 2.0.0` `Experimental`

Creates an `AccountError` for an unsupported account. `implementation` is the implementation found on chain.

```ts
export declare const notSupported: (options: Options & {
  readonly implementation?: `0x${string}` | undefined
}) => AccountError
```

### sessionsNotInstalled

`Since 2.0.0` `Experimental`

Creates an `AccountError` for an account without Smart Sessions.

```ts
export declare const sessionsNotInstalled: (options: Options) => AccountError
```

### signingFailed

`Since 2.0.0` `Experimental`

Creates an `AccountError` for an owner that could not sign.

```ts
export declare const signingFailed: (options: Options) => AccountError
```

### invalidOptions

`Since 2.0.0` `Experimental`

Creates an `AccountError` for options that cannot describe a valid account.

```ts
export declare const invalidOptions: (options: Options) => AccountError
```

### chainMismatch

`Since 2.0.0` `Experimental`

Creates an `AccountError` for an account used on the wrong chain.

```ts
export declare const chainMismatch: (options: Options & {
  readonly expected: number
  readonly actual: number
}) => AccountError
```

### ownerNotFound

`Since 2.0.0` `Experimental`

Creates an `AccountError` for an owner the account doesn't have.

```ts
export declare const ownerNotFound: (options: Options & {
  readonly owner: `0x${string}`
}) => AccountError
```

### ownerExists

`Since 2.0.0` `Experimental`

Creates an `AccountError` for an owner the account already has.

```ts
export declare const ownerExists: (options: Options & {
  readonly owner: `0x${string}`
}) => AccountError
```

### thresholdUnreachable

`Since 2.0.0` `Experimental`

Creates an `AccountError` for a change that would leave fewer owners than the threshold.

```ts
export declare const thresholdUnreachable: (options: Options & {
  readonly threshold: number
  readonly owners: number
}) => AccountError
```

### operationNotSupported

`Since 2.0.0` `Experimental`

Creates an `AccountError` for an owner change the account can't make.

```ts
export declare const operationNotSupported: (options: Options & {
  readonly operation: string
}) => AccountError
```
