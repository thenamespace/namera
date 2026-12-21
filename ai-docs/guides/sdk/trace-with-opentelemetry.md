# Trace with OpenTelemetry

Send the Namera SDK's spans, such as Namera.Grant.create, to your OpenTelemetry tracer with @namera-ai/sdk/otel, from the Promise API or the Effect API.

This guide sends the SDK's spans, such as `Namera.Grant.create`, to your app's OpenTelemetry tracer, nested under your
own spans.

The bridge is the optional `@namera-ai/sdk/otel` entry. It is marked `unstable`, so expect its API to change in a minor
release.

## Prerequisites

- An app with OpenTelemetry set up, and its tracer provider registered globally, with
  `trace.setGlobalTracerProvider` or the OpenTelemetry Node SDK.

## Install the peers

The entry needs two optional peers of the SDK.

**pnpm**
    ```sh
    pnpm add @effect/opentelemetry @opentelemetry/api
    ```
**npm**
    ```sh
    npm install @effect/opentelemetry @opentelemetry/api
    ```
**yarn**
    ```sh
    yarn add @effect/opentelemetry @opentelemetry/api
    ```
**bun**
    ```sh
    bun add @effect/opentelemetry @opentelemetry/api
    ```

## Turn it on

**Promise**
    Call `Otel.install()` once at startup. Every later Namera call nests its span under the span active where it was
    called.

    ```ts
    // tracing.ts
    import { Grant } from "@namera-ai/sdk"
    import { Otel } from "@namera-ai/sdk/otel"
    import { trace } from "@opentelemetry/api"
    import { createPublicClient, http } from "viem"
    import { baseSepolia } from "viem/chains"

    // register your tracer provider before this line, for example with the OpenTelemetry Node SDK
    const uninstall = Otel.install()

    const client = createPublicClient({ chain: baseSepolia, transport: http() })
    const grant = Grant.parse(process.env.GRANT_TOKEN)

    await trace.getTracer("checkout").startActiveSpan("checkout", async (span) => {
      await Grant.getStatus(client, { grant }) // a Namera.Grant.getStatus span under "checkout"
      span.end()
    })

    uninstall()
    ```
**Effect**
    Provide `Otel.layer` to the program. Namera's spans nest under the program's spans, or under the active
    OpenTelemetry span at the top.

    ```ts
    // tracing.ts
    import { Grant } from "@namera-ai/sdk/effect"
    import { Otel } from "@namera-ai/sdk/otel"
    import { Effect } from "effect"
    import { createPublicClient, http } from "viem"
    import { baseSepolia } from "viem/chains"

    const client = createPublicClient({ chain: baseSepolia, transport: http() })

    const program = Effect.gen(function*() {
      const grant = yield* Grant.parse(process.env.GRANT_TOKEN)
      return yield* Grant.getStatus(client, { grant })
    }).pipe(Effect.withSpan("checkout"), Effect.provide(Otel.layer))

    await Effect.runPromise(program)
    ```

`Otel.install()` returns a function that uninstalls it. It affects only the Promise API.

In the Effect API, the tracer in a program's context always wins. A program that already provides an OpenTelemetry
tracer, through `@effect/opentelemetry`'s Node SDK, needs no `Otel.layer`.

Until the `otel` entry is used, Namera creates no spans, and bundlers drop Effect's span code.

## What a span holds

Spans are named `Namera.<Module>.<function>`: `Namera.Grant.create`, `Namera.Grant.check`,
`Namera.KernelAccount.from`, `Namera.SmartAccount.addOwnerSync`.

| Attribute             | Value                                                  |
| --------------------- | ------------------------------------------------------ |
| `namera.chain.id`     | The chain, or every chain of a call on several         |
| `namera.account.type` | The account's type                                     |
| `namera.grant.id`     | The grant's id                                         |

Each attribute is set where it applies.

Spans never hold keys, signatures, addresses or endpoint URLs, because spans leave the process through your exporter.

Failures are recorded with URLs removed from the message and the stack. That includes the viem error a `ChainError`
keeps as its cause, whose message has the request URL and any API key in it.

See the [`Otel` reference](../../reference/otel.md) for the layer's type.

## Troubleshooting

### No Namera spans appear

The tracer provider isn't registered globally. `Otel` reads the global provider: register yours with
`trace.setGlobalTracerProvider` or the OpenTelemetry Node SDK, before the first Namera call.

### `Cannot find module '@effect/opentelemetry'`

The optional peers aren't installed. Install `@effect/opentelemetry` and `@opentelemetry/api`.

### Namera's spans aren't under your span

The Promise API nests under the span active where the call was made. Make the call inside `startActiveSpan`, or with
your span set as active in the context.

## Next steps

- [The Effect API](./the-effect-api.md)
- [Handle errors](./handle-errors.md)
