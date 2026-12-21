# ChainError

Failures talking to a chain through the caller's client: the transport, the node's JSON-RPC error, a reverted call, or a timeout.

**Details**

Raw viem and ox errors from the client never leave Namera untranslated: they become a `ChainError`, with the
original error kept as the reason's `cause`.

```ts
import { ChainError } from "@namera-ai/sdk"
```

## Errors

### Transport

`Since 2.0.0` `Experimental`

The client could not reach the node, or the node's answer could not be read.

```ts
export class Transport extends Data.TaggedError("Transport")<{
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### Rpc

`Since 2.0.0` `Experimental`

The node answered the request with a JSON-RPC error.

```ts
export class Rpc extends Data.TaggedError("Rpc")<{
  readonly code: number
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### Reverted

`Since 2.0.0` `Experimental`

The call or transaction reverted on chain. `data` is the revert data, when the node returned it.

```ts
export class Reverted extends Data.TaggedError("Reverted")<{
  readonly data?: `0x${string}`
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### Timeout

`Since 2.0.0` `Experimental`

The request did not complete within the client's timeout.

```ts
export class Timeout extends Data.TaggedError("Timeout")<{
  readonly detail?: string
  readonly cause?: unknown
}> {
  override get message(): string
  get hint(): string
}
```

### ChainError

`Since 2.0.0` `Experimental`

A failure talking to a chain. `reason` says which; `method`, `chainId` and `url` say where, when known. `url` never
includes credentials (user info, query, or a key in the path).

```ts
export class ChainError extends Data.TaggedError("ChainError")<{
  readonly method?: string
  readonly chainId?: number
  readonly url?: string
  readonly reason: ChainErrorReason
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
import { ChainError } from "@namera-ai/sdk"

const error = ChainError.rpc({ code: -32601, method: "eth_chainId" })

error instanceof ChainError.ChainError && error.reason._tag === "Rpc" // => true
error.shortMessage // => "The node rejected the request with code -32601"
error.metaMessages[0] // => "Method: eth_chainId"
```

## Models

### ChainErrorReason

`Since 2.0.0` `Experimental`

The specific failure behind a `ChainError`.

```ts
export type ChainErrorReason = Transport | Rpc | Reverted | Timeout
```

### Options

`Since 2.0.0` `Experimental`

The options every `ChainError` constructor accepts: where the failure happened (the JSON-RPC method, the chain id
and the endpoint URL, which is stored without credentials), a detail for the message, and the underlying failure.

```ts
export interface Options {
  readonly method?: string | undefined
  readonly chainId?: number | undefined
  readonly url?: string | undefined
  readonly detail?: string | undefined
  readonly cause?: unknown
}
```

## Guards

### isChainError

`Since 2.0.0` `Experimental`

Checks whether a value is a `ChainError`, from any copy of the package.

```ts
export declare const isChainError: (u: unknown) => u is ChainError
```

## Constructors

### transport

`Since 2.0.0` `Experimental`

Creates a `ChainError` for a transport failure.

```ts
export declare const transport: (options?: Options) => ChainError
```

### rpc

`Since 2.0.0` `Experimental`

Creates a `ChainError` for a JSON-RPC error the node answered with.

```ts
export declare const rpc: (options: Options & {
  readonly code: number
}) => ChainError
```

### reverted

`Since 2.0.0` `Experimental`

Creates a `ChainError` for a reverted call. `data` is the revert data, when known.

```ts
export declare const reverted: (options?: Options & {
  readonly data?: `0x${string}` | undefined
}) => ChainError
```

### timeout

`Since 2.0.0` `Experimental`

Creates a `ChainError` for a request that timed out.

```ts
export declare const timeout: (options?: Options) => ChainError
```
