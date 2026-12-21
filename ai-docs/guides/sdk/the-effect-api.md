# The Effect API

The Namera SDK's Effect API, @namera-ai/sdk/effect: the same modules as the Promise API with typed errors and Keystore layers, and when to choose it.

The **Effect API** is `@namera-ai/sdk/effect`: the same modules, names and options as the Promise API, with every
asynchronous function returning an `Effect` instead of a `Promise`.

It is for apps written with [Effect](https://effect.website) v4. Both APIs run the same code and fail with the same
error instances, so you can mix them in one codebase. The Effect API is experimental, like the rest of the SDK.

## The same modules

Each entry of the Promise API has an Effect twin:

| Promise API                 | Effect API                        |
| --------------------------- | --------------------------------- |
| `@namera-ai/sdk`            | `@namera-ai/sdk/effect`           |
| `@namera-ai/sdk/accounts`   | `@namera-ai/sdk/effect/accounts`  |
| `@namera-ai/sdk/keys`       | `@namera-ai/sdk/effect/keys`      |
| `@namera-ai/sdk/infra`      | `@namera-ai/sdk/effect/infra`     |
| `@namera-ai/sdk/node`       | `@namera-ai/sdk/effect/node`      |
| `@namera-ai/sdk/browser`    | `@namera-ai/sdk/effect/browser`   |

`Grant`, `Session`, `KernelAccount`, `Keystore` and the other modules keep their names. Functions take the same
options, without `signal`: interrupting the fiber cancels the call.

Pure functions are the same values in both APIs. `Policy.*`, `Session.describe` and `Compat.check` return the same
thing either way, and the `Bundler.*` and `Paymaster.*` helpers are shared.

Constructors that validate their input return an `Effect` in the Effect API. `Session.from`, `SessionKey.ecdsa` and
`Grant.parse` throw in the Promise API, and fail in the error channel here.

## One call, both ways

This checks calls against a grant without the session key, and retries when the node times out.

**Promise**
    ```ts
    // check.ts
    import { ChainError, Grant } from "@namera-ai/sdk"
    import { createPublicClient, encodeFunctionData, erc20Abi, http, parseUnits } from "viem"
    import { baseSepolia } from "viem/chains"

    const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
    const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

    const client = createPublicClient({ chain: baseSepolia, transport: http() })
    const grant = Grant.parse(process.env.GRANT_TOKEN)
    const calls = [{
      to: USDC,
      data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("25", 6)] })
    }] as const

    const check = async (attempt = 1): Promise<Grant.check.Result> => {
      try {
        return await Grant.check(client, { grant, calls })
      } catch (error) {
        const timedOut = error instanceof ChainError.ChainError && error.reason._tag === "Timeout"
        if (timedOut && attempt < 3) return check(attempt + 1)
        throw error
      }
    }

    const result = await check()
    result.ok // => true
    ```
**Effect**
    ```ts
    // check.ts
    import { Grant } from "@namera-ai/sdk/effect"
    import { Effect } from "effect"
    import { createPublicClient, encodeFunctionData, erc20Abi, http, parseUnits } from "viem"
    import { baseSepolia } from "viem/chains"

    const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
    const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

    const client = createPublicClient({ chain: baseSepolia, transport: http() })
    const calls = [{
      to: USDC,
      data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("25", 6)] })
    }] as const

    const program = Effect.gen(function*() {
      const grant = yield* Grant.parse(process.env.GRANT_TOKEN)
      return yield* Grant.check(client, { grant, calls })
    }).pipe(
      Effect.retry({
        times: 2,
        while: (error) => error._tag === "ChainError" && error.reason._tag === "Timeout"
      })
    )

    const result = await Effect.runPromise(program)
    result.ok // => true
    ```

In the Effect version, the type of `program` names its failures: `GrantError` and `ChainError`. The Promise version
rejects with the same two errors, but its type doesn't say so.

`Effect.retry` with `while` retries only the failures you name. The Promise version needs its own loop.

## Typed errors

Every failure is a tagged error class with a tagged `reason`: `ChainError` with `Transport`, `Rpc`, `Reverted` or
`Timeout`, for example. Handle a family with `Effect.catchTag`, and one reason of a family with `Effect.catchReason`.

```ts
// status.ts
import { Grant } from "@namera-ai/sdk/effect"
import { Effect } from "effect"
import { createPublicClient, http } from "viem"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })

const status = Effect.gen(function*() {
  const grant = yield* Grant.parse(process.env.GRANT_TOKEN)
  return yield* Grant.getStatus(client, { grant })
}).pipe(
  Effect.catchReason("GrantError", "Malformed", () => Effect.succeed(undefined)),
  Effect.catchReason("ChainError", "Timeout", () => Effect.succeed(undefined))
)
```

The error classes are the same values in both APIs. `instanceof`, `Effect.catchTag` and `Effect.catchReason` work on
an error from either side, and on one rebuilt with `NameraError.fromJSON`. See [Handle errors](./handle-errors.md).

## No requirements, and one service

Every effect the SDK returns has `never` as its requirements. You don't provide a layer to call `Grant.create` or
`Grant.check`.

Services exist only in the Effect API, for key storage. `Keystore.CurrentKeystore` carries the program's key store,
chosen once where the program is assembled:

| Layer                                                   | Store                  |
| ------------------------------------------------------- | ---------------------- |
| `Keystore.layer(store)`                                 | The given store        |
| `Keystore.layerMemory`                                  | A new in-memory store  |
| `Keystore.layerEncryptedJson({ password, data? })`      | An encrypted JSON store |
| `Keystore.layerFile(options)` (`/effect/node`)          | A folder of key files  |
| `Keystore.layerOsKeychain(options)` (`/effect/node`)    | The OS keychain        |
| `Keystore.layerWebCrypto(options?)` (`/effect/browser`) | A WebCrypto store      |

```ts
// keys.ts
import { Keystore } from "@namera-ai/sdk/effect"
import { Effect } from "effect"

const program = Effect.gen(function*() {
  const store = yield* Keystore.CurrentKeystore
  return yield* Keystore.create(store, { curve: "secp256k1", label: "agent-1" })
})

await Effect.runPromise(program.pipe(Effect.provide(Keystore.layerMemory)))
```

Where an API accepts both an option and a service for the same thing, the service in context wins. See
[Store keys safely](./store-keys-safely.md).

Tracing is the other layer: `Otel.layer` from `@namera-ai/sdk/otel` sends Namera's spans to OpenTelemetry. See
[Trace with OpenTelemetry](./trace-with-opentelemetry.md).

## When to choose it

Choose the Effect API when your app is written with Effect. You get typed failures, interruption instead of
`AbortSignal`, retries and timeouts from Effect's own combinators, and Namera's spans under your program's spans.

Choose the Promise API otherwise. It has the same features, and needs no knowledge of Effect: `effect` is a peer
dependency of the SDK either way, but the Promise API keeps it out of your code.
