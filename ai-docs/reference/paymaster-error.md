# PaymasterError

Failures from a paymaster: it rejected the user operation, its sponsorship policy isn't active, it (or the account paying it in tokens) lacks funds, or it only accepts operations from other bundlers.

```ts
import { PaymasterError } from "@namera-ai/sdk"
```

## Errors

### Rejected

`Since 2.0.0` `Experimental`

The paymaster refused the user operation for a reason Namera has no specific case for. `message` is the
paymaster's own message.

```ts
export class Rejected extends Data.TaggedError("Rejected")<{
  readonly vendor: string
  readonly message: string
}> {
  get hint(): string
}
```

### PolicyInactive

`Since 2.0.0` `Experimental`

The sponsorship policy isn't active, or doesn't cover this chain.

```ts
export class PolicyInactive extends Data.TaggedError("PolicyInactive")<{
  readonly detail?: string
}> {
  override get message(): string
  get hint(): string
}
```

### InsufficientBalance

`Since 2.0.0` `Experimental`

The sponsor's balance (the policy's billing account, or the paymaster's deposit) or the account's token balance
can't cover the operation.

```ts
export class InsufficientBalance extends Data.TaggedError("InsufficientBalance")<{
  readonly detail?: string
}> {
  override get message(): string
  get hint(): string
}
```

### BundlerBound

`Since 2.0.0` `Experimental`

The paymaster only accepts user operations bundled by certain bundlers (Pimlico's singleton paymaster, behind
Pimlico's and ZeroDev's sponsorship and Pimlico's ERC-20 paymaster, reverts `BundlerNotAllowed`). `bundler` is
the address it refused, when the revert named it.

```ts
export class BundlerBound extends Data.TaggedError("BundlerBound")<{
  readonly bundler?: `0x${string}`
  readonly detail?: string
}> {
  override get message(): string
  get hint(): string
}
```

### PaymasterError

`Since 2.0.0` `Experimental`

A failure from a paymaster. `reason` says which; `vendor` and `url` say where, when known. `url` never includes
credentials.

```ts
export class PaymasterError extends Data.TaggedError("PaymasterError")<{
  readonly vendor?: string
  readonly url?: string
  readonly reason: PaymasterErrorReason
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
import { PaymasterError } from "@namera-ai/sdk"

const error = PaymasterError.policyInactive({ vendor: "pimlico", detail: "sponsorshipPolicy not active" })

error instanceof PaymasterError.PaymasterError && error.reason._tag === "PolicyInactive" // => true
error.shortMessage // => "The paymaster's sponsorship policy is not active: sponsorshipPolicy not active"
```

## Models

### PaymasterErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind a `PaymasterError`.

```ts
export type PaymasterErrorReason = Rejected | PolicyInactive | InsufficientBalance | BundlerBound
```

### Options

`Since 2.0.0` `Experimental`

The options every `PaymasterError` constructor accepts: the paymaster's vendor and endpoint (stored without
credentials), and a detail for the message (the paymaster's own words).

```ts
export interface Options {
  readonly vendor?: string | undefined
  readonly url?: string | undefined
  readonly detail?: string | undefined
}
```

## Guards

### isPaymasterError

`Since 2.0.0` `Experimental`

Checks whether a value is a `PaymasterError`, from any copy of the package.

```ts
export declare const isPaymasterError: (u: unknown) => u is PaymasterError
```

## Constructors

### rejected

`Since 2.0.0` `Experimental`

Creates a `PaymasterError` for a paymaster's refusal, with its message.

```ts
export declare const rejected: (options: Omit<Options, "detail" | "vendor"> & {
  readonly vendor: string
  readonly message: string
}) => PaymasterError
```

### policyInactive

`Since 2.0.0` `Experimental`

Creates a `PaymasterError` for an inactive sponsorship policy.

```ts
export declare const policyInactive: (options?: Options) => PaymasterError
```

### insufficientBalance

`Since 2.0.0` `Experimental`

Creates a `PaymasterError` for a balance too low to pay for the operation.

```ts
export declare const insufficientBalance: (options?: Options) => PaymasterError
```

### bundlerBound

`Since 2.0.0` `Experimental`

Creates a `PaymasterError` for a paymaster that refuses the bundler. `bundler` is the refused address, when known.

```ts
export declare const bundlerBound: (options?: Options & {
  readonly bundler?: `0x${string}` | undefined
}) => PaymasterError
```
