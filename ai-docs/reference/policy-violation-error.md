# PolicyViolationError

Operations and signatures a grant's session would refuse, caught before signing: a call nothing allows, an argument a condition rejects, a spent budget, a signature no signing policy allows, or a session outside its window, not enabled or revoked.

```ts
import { PolicyViolationError } from "@namera-ai/sdk"
```

## Errors

### CallNotAllowed

`Since 2.0.0` `Experimental`

A call no policy of the session allows: no action for its target and function, and no `Policy.anyCall`, or a call
Smart Sessions never allows (a nested `execute` on the account, Smart Sessions itself).

```ts
export class CallNotAllowed extends Data.TaggedError("CallNotAllowed")<{
  readonly call: number
  readonly to: `0x${string}`
  readonly selector: `0x${string}`
}> {
  override get message(): string
  get hint(): string
}
```

### ArgumentRejected

`Since 2.0.0` `Experimental`

A call the session allows, with arguments or a value its conditions reject (`policy: "arguments"`), or an approval
of a spender or amount `Policy.approvals` doesn't allow (`policy: "approvals"`).

```ts
export class ArgumentRejected extends Data.TaggedError("ArgumentRejected")<{
  readonly call: number
  readonly to: `0x${string}`
  readonly selector: `0x${string}`
  readonly policy: "arguments" | "approvals"
}> {
  override get message(): string
  get hint(): string
}
```

### SpendLimitExceeded

`Since 2.0.0` `Experimental`

The calls would spend more of a token than the session's budget has left this period.

```ts
export class SpendLimitExceeded extends Data.TaggedError("SpendLimitExceeded")<{
  readonly token: `0x${string}`
  readonly attempted: bigint
  readonly remaining: bigint
  readonly resetsAt?: number
}> {
  override get message(): string
  get hint(): string
}
```

### ValueLimitExceeded

`Since 2.0.0` `Experimental`

The calls would send more native currency than the session's budget has left this period.

```ts
export class ValueLimitExceeded extends Data.TaggedError("ValueLimitExceeded")<{
  readonly attempted: bigint
  readonly remaining: bigint
  readonly resetsAt?: number
}> {
  override get message(): string
  get hint(): string
}
```

### RateLimited

`Since 2.0.0` `Experimental`

The session has sent as many operations as its rate limit allows this period.

```ts
export class RateLimited extends Data.TaggedError("RateLimited")<{
  readonly remaining: bigint
  readonly resetsAt?: number
}> {
  override get message(): string
  get hint(): string
}
```

### GasLimitExceeded

`Since 2.0.0` `Experimental`

The operation's worst-case gas cost exceeds what the session's gas budget has left this period.

```ts
export class GasLimitExceeded extends Data.TaggedError("GasLimitExceeded")<{
  readonly attempted: bigint
  readonly remaining: bigint
  readonly resetsAt?: number
}> {
  override get message(): string
  get hint(): string
}
```

### SignatureNotAllowed

`Since 2.0.0` `Experimental`

No signing policy of the session allows the signature.

```ts
export class SignatureNotAllowed extends Data.TaggedError("SignatureNotAllowed")<{
  readonly detail: string
}> {
  override get message(): string
  get hint(): string
}
```

### PaymasterNotAllowed

`Since 2.0.0` `Experimental`

The operation uses a paymaster, and the session doesn't allow one: it was made without `sponsored: true`
(Smart Sessions' `PaymasterValidationNotEnabled`).

```ts
export class PaymasterNotAllowed extends Data.TaggedError("PaymasterNotAllowed") {
  override get message(): string
  get hint(): string
}
```

### SessionExpired

`Since 2.0.0` `Experimental`

The session's window has ended.

```ts
export class SessionExpired extends Data.TaggedError("SessionExpired")<{
  readonly validUntil: number
}> {
  override get message(): string
  get hint(): string
}
```

### SessionNotYetValid

`Since 2.0.0` `Experimental`

The session's window hasn't started.

```ts
export class SessionNotYetValid extends Data.TaggedError("SessionNotYetValid")<{
  readonly validAfter: number
}> {
  override get message(): string
  get hint(): string
}
```

### SessionNotEnabled

`Since 2.0.0` `Experimental`

The session isn't enabled on the chain yet, which signatures need (operations enable it themselves).

```ts
export class SessionNotEnabled extends Data.TaggedError("SessionNotEnabled") {
  override get message(): string
  get hint(): string
}
```

### SessionRevoked

`Since 2.0.0` `Experimental`

The session was removed, or its grant's enable signature was used up or revoked, so it can't be enabled again.

```ts
export class SessionRevoked extends Data.TaggedError("SessionRevoked") {
  override get message(): string
  get hint(): string
}
```

### PolicyViolationError

`Since 2.0.0` `Experimental`

What the session would refuse, found before signing. `violations` lists every reason; `reason` is the first.

```ts
export class PolicyViolationError extends Data.TaggedError("PolicyViolationError")<{
  readonly violations: readonly [
    PolicyViolationReason,
    ...Array<PolicyViolationReason>
  ]
}> implements NameraError.Fields {
  readonly [TypeId]
  readonly [NameraErrorTypeId]
  get reason(): PolicyViolationReason
  override get cause(): PolicyViolationReason
  get shortMessage(): string
  get details(): string | undefined
  get docsPath(): string | undefined
  get metaMessages(): ReadonlyArray<string>
  get version(): string
  override get message(): string
}
```

```ts
import { PolicyViolationError } from "@namera-ai/sdk"

const error = PolicyViolationError.make([{ _tag: "RateLimited", remaining: 0n, resetsAt: 1_800_000_000 }])
PolicyViolationError.isPolicyViolationError(error) // => true
error.reason._tag // => "RateLimited"
```

## Models

### PolicyViolationReason

`Since 2.0.0` `Experimental`

One reason the session would refuse.

```ts
export type PolicyViolationReason = CallNotAllowed | ArgumentRejected | SpendLimitExceeded | ValueLimitExceeded | RateLimited | GasLimitExceeded | SignatureNotAllowed | PaymasterNotAllowed | SessionExpired | SessionNotYetValid | SessionNotEnabled | SessionRevoked
```

## Guards

### isPolicyViolationError

`Since 2.0.0` `Experimental`

Checks whether a value is a `PolicyViolationError`, from any copy of the package.

```ts
export declare const isPolicyViolationError: (u: unknown) => u is PolicyViolationError
```

## Constructors

### toReason

`Since 2.0.0` `Experimental`

A reason from its plain description (`_tag` and fields).

```ts
export declare const toReason: (violation: Violation) => PolicyViolationReason
```

### make

`Since 2.0.0` `Experimental`

A `PolicyViolationError` for one or more violations, given as reasons or their plain descriptions.

```ts
export declare const make: (violations: readonly [
  Violation | PolicyViolationReason,
  ...Array<Violation | PolicyViolationReason>
]) => PolicyViolationError
```
