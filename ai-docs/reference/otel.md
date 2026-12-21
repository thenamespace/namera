# Otel

The OpenTelemetry bridge: Namera's spans (Namera.Grant.create, Namera.SmartAccount.detect, …) on the app's OpenTelemetry tracer, nested under its active span.

**Details**

Spans carry `namera.chain.id`, `namera.account.type` and `namera.grant.id` where they apply, never keys,
signatures or endpoint URLs. Failures are recorded with URLs redacted from their messages and stacks, including
the messages of the viem errors a `ChainError` keeps as its cause.

Needs `@effect/opentelemetry` and `@opentelemetry/api` (optional peers) and the app's own tracer provider, registered
globally (`trace.setGlobalTracerProvider`, or the OpenTelemetry Node SDK).

```ts
import { Otel } from "@namera-ai/sdk/otel"
```

## Layers

### layer

`Since 2.0.0` `Unstable`

Layer that sends Namera's spans to the global OpenTelemetry tracer provider, as the `@namera-ai/sdk` tracer.

**When to use**

Use with the Effect API: provide it to a program, and its Namera spans nest under the program's spans or, at the
top, under the active OpenTelemetry span. A program that already provides an OpenTelemetry tracer (the
`@effect/opentelemetry` Node SDK) needs nothing: Namera's spans go to the tracer in context.

**Details**

Built from `@effect/opentelemetry`'s `OtelTracer` (the global provider, as `OtelTracer.layerGlobal` reads it), with
failures redacted as the module describes.

```ts
export declare const layer: Layer.Layer<never>
```

```ts
import { Grant } from "@namera-ai/sdk/effect"
import { Otel } from "@namera-ai/sdk/otel"
import { Effect } from "effect"

const program = Grant.getStatus(client, { grant }).pipe(Effect.withSpan("checkout"), Effect.provide(Otel.layer))
```

## Tracing

### install

`Since 2.0.0` `Unstable`

Sends the Promise API's spans to the global OpenTelemetry tracer provider, and returns a function that stops it.

**When to use**

Use when an app on the Promise API has OpenTelemetry set up: call it once at startup, and each Namera call then
nests its span under the span active where it was called.

**Details**

Installs `Otel.layer` for every later Promise call. The Effect API is unaffected: Effect programs provide
`Otel.layer` or their own tracer, and the tracer in a program's context always wins.

```ts
export declare const install: () => () => void
```

```ts
import { Grant } from "@namera-ai/sdk"
import { Otel } from "@namera-ai/sdk/otel"
import { trace } from "@opentelemetry/api"

Otel.install()

await trace.getTracer("app").startActiveSpan("checkout", async (span) => {
  await Grant.getStatus(client, { grant }) // a `Namera.Grant.getStatus` span under "checkout"
  span.end()
})
```
