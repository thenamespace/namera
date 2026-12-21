# Handle errors

Catch Namera SDK errors with NameraError.decode, match them by tag in the Promise and Effect APIs, explain refused operations, and retry only when safe.

This guide catches a failed operation, matches the error by its tags, shows a refusal to the user, and retries only
what is safe to retry.

Every error the SDK raises belongs to one **family** class, such as `ChainError`, with a tagged `reason` for the
specific failure, such as `Timeout`. Tags are public API and change only in a major release. The error modules are
experimental, like the rest of the SDK.

## Prerequisites

- An agent that sends operations. See [Act as the agent](./act-as-the-agent.md), or `agent.ts` from
  [Choose a bundler](./choose-a-bundler.md).

## The families

| Family                 | Raised when                                                           |
| ---------------------- | --------------------------------------------------------------------- |
| `PolicyViolationError` | The session would refuse an operation or a signature                  |
| `GrantError`           | A grant is malformed, doesn't cover the chain, or doesn't match the signer |
| `SessionError`         | A session is malformed or refused by `Session.validate`               |
| `ChainError`           | The node can't be reached, refuses a request, reverts or times out    |
| `BundlerError`         | The bundler rejects, doesn't support, or drops an operation           |
| `PaymasterError`       | The paymaster refuses to sponsor                                      |
| `CompatError`          | The account, bundler and paymaster can't work together                |
| `AccountError`         | An account operation can't be done                                    |
| `KeystoreError`        | A key store can't find, unlock or use a key                           |
| `SessionKeyError`      | A session key is malformed                                            |
| `SerializationError`   | A serialized error can't be read                                      |

Every family carries viem's error fields: `shortMessage`, `details` and `metaMessages`. The last line of
`metaMessages` is a hint, and each reason has the same text as `hint`.

See the [`NameraError` reference](../../reference/namera-error.md) for every family and reason.

## Decode a failed viem call

The agent sends operations with viem, and viem wraps the errors it gets. `NameraError.decode` finds the Namera error a
failure stands for.

**Promise**
    ```ts
    // send.ts
    import { Bundler, NameraError, PolicyViolationError } from "@namera-ai/sdk"
    import { encodeFunctionData, erc20Abi, parseUnits } from "viem"
    import { createBundlerClient } from "viem/account-abstraction"

    import { agent, client } from "./agent.ts"

    const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
    const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

    const bundler = createBundlerClient({
      account: agent,
      client,
      ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
    })

    try {
      const hash = await bundler.sendUserOperation({
        calls: [{
          to: USDC,
          data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("500", 6)] })
        }]
      })
      await bundler.waitForUserOperationReceipt({ hash })
    } catch (failure) {
      const error = NameraError.decode(failure)
      if (error instanceof PolicyViolationError.PolicyViolationError) {
        console.log(error.reason._tag)
      } else {
        throw error
      }
    }
    ```
**Effect**
    ```ts
    // send.ts
    import { Bundler, NameraError, PolicyViolationError } from "@namera-ai/sdk/effect"
    import { Effect } from "effect"
    import { encodeFunctionData, erc20Abi, parseUnits } from "viem"
    import { createBundlerClient } from "viem/account-abstraction"

    import { agent, client } from "./agent.ts"

    const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
    const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

    const bundler = createBundlerClient({
      account: agent,
      client,
      ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
    })

    const send = Effect.gen(function*() {
      const hash = yield* Effect.tryPromise({
        try: () =>
          bundler.sendUserOperation({
            calls: [{
              to: USDC,
              data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("500", 6)] })
            }]
          }),
        catch: (failure) => NameraError.decode(failure)
      })
      return yield* Effect.tryPromise({
        try: () => bundler.waitForUserOperationReceipt({ hash }),
        catch: (failure) => NameraError.decode(failure)
      })
    }).pipe(
      Effect.catchIf(
        PolicyViolationError.isPolicyViolationError,
        (error) => Effect.sync(() => console.log(error.reason._tag))
      )
    )

    await Effect.runPromise(send)
    ```

```txt
SpendLimitExceeded
```

The output is for a session that allows the transfer, with a daily USDC budget of 200.

The agent's account checks every operation against the session's policies before the session key signs. A violation
rejects with `PolicyViolationError` and nothing is sent.

`decode` also reads what the bundler and paymaster answered. Smart Sessions' reverts become `PolicyViolationError`
where the revert says enough, and EntryPoint codes become `BundlerError` with `Rejected` and the code in `reason.aa`.

Anything that isn't a Namera error comes back unchanged, so rethrow it.

## Match by tag

Narrow a family with `instanceof`, or the family's guard, then switch on `reason._tag`.

```ts
// match.ts
import { BundlerError, ChainError, CompatError, PaymasterError } from "@namera-ai/sdk"

export const describeFailure = (error: unknown): string => {
  if (error instanceof ChainError.ChainError) {
    return error.reason._tag === "Timeout" ? "The network is slow. Try again." : error.shortMessage
  }
  if (BundlerError.isBundlerError(error) && error.reason._tag === "Rejected") {
    return `The bundler refused the operation (${error.reason.aa ?? error.reason.code}): ${error.reason.hint}`
  }
  if (PaymasterError.isPaymasterError(error)) return `Gas sponsorship failed: ${error.reason.hint}`
  if (CompatError.isCompatError(error)) return error.reason.problems.map((problem) => problem.message).join("\n")
  throw error
}
```

The guards (`isChainError`, `isBundlerError` and the others) work across two copies of the SDK in one dependency
tree, where `instanceof` fails. `NameraError.isNameraError` recognises every family.

In the Effect API, `Effect.catchTag` handles a family and `Effect.catchReason` one reason of it:

```ts
// match.ts
import { Grant } from "@namera-ai/sdk/effect"
import { Effect } from "effect"
import { createPublicClient, http } from "viem"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })

const status = Effect.gen(function*() {
  const grant = yield* Grant.parse(process.env.GRANT_TOKEN)
  return yield* Grant.getStatus(client, { grant })
}).pipe(
  Effect.catchReason("GrantError", "ChainNotCovered", () => Effect.succeed(undefined)),
  Effect.catchTag("ChainError", (error) => Effect.fail(new Error(error.shortMessage)))
)
```

## Show a refusal to the user

A `PolicyViolationError` lists every reason in `violations`. `reason` is the first one. Each reason has a `message`
and a `hint`, and the limits say what is left and when it resets.

```ts
// explain.ts
import { PolicyViolationError } from "@namera-ai/sdk"
import { formatUnits } from "viem"

const when = (resetsAt: number | undefined) =>
  resetsAt === undefined ? "" : ` It resets at ${new Date(resetsAt * 1000).toLocaleString()}.`

export const explain = (error: PolicyViolationError.PolicyViolationError): string => {
  const reason = error.reason
  switch (reason._tag) {
    case "SpendLimitExceeded":
      return `This would spend more than the ${formatUnits(reason.remaining, 6)} USDC left today.${when(reason.resetsAt)}`
    case "RateLimited":
      return `The agent has sent as many operations as it may for now.${when(reason.resetsAt)}`
    case "SessionExpired":
    case "SessionRevoked":
      return "The agent's access has ended. Approve a new grant to continue."
    case "CallNotAllowed":
    case "ArgumentRejected":
      return "The agent isn't allowed to do this. Approve a grant that allows it."
    default:
      return reason.message
  }
}
```

The `formatUnits` call assumes a USDC budget. `reason.token` names the token, so format with its decimals.

`resetsAt` is in seconds, and absent for a lifetime budget.

### Send errors to another process

An agent's tool result, a worker's message or an EIP-1193 error's `data` can carry an error as JSON.
`NameraError.toJSON` writes it, and `NameraError.fromJSON` rebuilds the same classes on the other side.

```ts
// tool.ts
import { NameraError, PolicyViolationError } from "@namera-ai/sdk"

// in the agent's process
export const toToolResult = (error: unknown): string =>
  JSON.stringify(NameraError.isNameraError(error) ? { error: NameraError.toJSON(error) } : { error: String(error) })

// in the app's process
export const fromToolResult = (text: string) => {
  const received = NameraError.fromJSON((JSON.parse(text) as { error: unknown }).error)
  return PolicyViolationError.isPolicyViolationError(received) ? received.violations : []
}
```

The JSON never holds keys, signatures or URLs with credentials, so it is safe to log or send.

`fromJSON` reads strictly. It throws `SerializationError` for anything that isn't a serialized Namera error, such as
the plain string `toToolResult` writes for a foreign error.

## Retry what is safe to retry

| Failure                                                                   | Retry?                                                          |
| ------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `ChainError` with `Transport` or `Timeout`                                | Yes, with backoff                                               |
| `BundlerError` with `Dropped`                                             | Wait for the receipt longer first; it may still be included     |
| `BundlerError` with `Rejected` and `AA25`                                 | After the previous operation on the lane is included            |
| `RateLimited`, `SpendLimitExceeded`, `ValueLimitExceeded`, `GasLimitExceeded` | After `resetsAt`, or with a smaller operation               |
| `SessionNotYetValid`                                                      | After `validAfter`                                              |
| `CallNotAllowed`, `ArgumentRejected`, `SignatureNotAllowed`               | No: change the call, or ask the owner for a new grant           |
| `SessionExpired`, `SessionRevoked`, `PaymasterNotAllowed`                 | No: ask the owner for a new grant                               |
| `CompatError`, `PaymasterError`                                           | No: change the bundler or paymaster, or fix the vendor's policy |

viem's HTTP transport retries requests itself. Tune it with `retryCount` in the bundler helper's `http` settings, or
in your client's `http()` transport.

> **Don't resend an operation that may still be included**
>
>   A dropped or slow operation can still land. Sending another one on the same lane takes the same nonce, which the
>   bundler refuses or treats as a replacement. Wait for the receipt, or check `Grant.getUsage`, before you resend.

## Troubleshooting

### `decode` returns the viem error unchanged

The failure carries nothing Namera recognises, such as a network error before any request was answered. Read viem's
`shortMessage`, and treat it as you would a `ChainError` with `Transport`.

### `instanceof` is false for a Namera error

Two copies of the SDK are installed. Use the family guards, such as `PolicyViolationError.isPolicyViolationError`,
which recognise errors from any copy.

## Next steps

- [Check calls before sending](./check-calls-before-sending.md)
- [Errors](./errors.md)
- [Track a grant](./track-a-grant.md)
