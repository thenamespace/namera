# CompatError

Failures combining an account, a bundler and a paymaster that can't work together, refused before anything is signed.

```ts
import { CompatError } from "@namera-ai/sdk"
```

## Models

### Problem

`Since 2.0.0` `Experimental`

One problem with a combination: a stable `code` and a sentence saying what is wrong and what to do.

**Details**

The codes are `PAYMASTER_BUNDLER_BOUND`, `PAYMASTER_AGENT_UNSUPPORTED`, `SPONSORSHIP_BUNDLER_BOUND`, `EIP7702_UNSUPPORTED`, `SLOW_INCLUSION`,
`SESSION_PERMIT_REQUIRED`, `SESSION_NOT_SPONSORED` and `NOT_ON_CHAIN`; `Compat.matrix()` lists the rule behind each.

```ts
export interface Problem {
  readonly code: "PAYMASTER_BUNDLER_BOUND" | "PAYMASTER_AGENT_UNSUPPORTED" | "SPONSORSHIP_BUNDLER_BOUND" | "EIP7702_UNSUPPORTED" | "SLOW_INCLUSION" | "SESSION_PERMIT_REQUIRED" | "SESSION_NOT_SPONSORED" | "NOT_ON_CHAIN"
  readonly message: string
}
```

### CompatErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind a `CompatError`.

```ts
export type CompatErrorReason = Incompatible
```

## Errors

### Incompatible

`Since 2.0.0` `Experimental`

The account, bundler and paymaster can't work together on the chain. `problems` lists every reason.

```ts
export class Incompatible extends Data.TaggedError("Incompatible")<{
  readonly problems: ReadonlyArray<Problem>
}> {
  override get message(): string
  get hint(): string
}
```

### CompatErrorReason

`Since 2.0.0` `Experimental`

The class of a `CompatError`'s reason.

```ts
export declare const CompatErrorReason: typeof Incompatible
```

### CompatError

`Since 2.0.0` `Experimental`

A combination of account, bundler and paymaster that can't work, refused before signing. `reason.problems` lists
what is wrong, with the codes `Compat.check` reports.

```ts
export class CompatError extends Data.TaggedError("CompatError")<{
  readonly reason: Incompatible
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
import { CompatError } from "@namera-ai/sdk"

const error = CompatError.incompatible([{ code: "PAYMASTER_BUNDLER_BOUND", message: "use Pimlico's bundler" }])

CompatError.isCompatError(error) // => true
error.reason.problems[0]?.code // => "PAYMASTER_BUNDLER_BOUND"
```

## Guards

### isCompatError

`Since 2.0.0` `Experimental`

Checks whether a value is a `CompatError`, from any copy of the package.

```ts
export declare const isCompatError: (u: unknown) => u is CompatError
```

## Constructors

### incompatible

`Since 2.0.0` `Experimental`

A `CompatError` for a list of problems.

```ts
export declare const incompatible: (problems: ReadonlyArray<Problem>) => CompatError
```
