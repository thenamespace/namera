# Errors

How Namera SDK errors work: one error class per family, such as GrantError or PolicyViolationError, with a tagged reason you match in the Promise or Effect API.

Every error the SDK raises is a **Namera error**: an instance of one error class per failure family, such as
`GrantError` or `ChainError`, carrying a tagged `reason` that names the exact failure. You match on the family's
`_tag`, then on the reason's `_tag`.

```text
 GrantError                          ◄─ family: error._tag === "GrantError"
 ├─ reason: Malformed                ◄─ reason: error.reason._tag === "Malformed"
 ├─ shortMessage, details, metaMessages, version   (viem's BaseError fields)
 └─ cause: the reason

 PolicyViolationError                ◄─ family: error._tag === "PolicyViolationError"
 ├─ violations: [SpendLimitExceeded, RateLimited, …]   every reason, in order
 └─ reason: violations[0]
```

## The error modules

Each family has its own module, named after its class. The module exports the class, one class per reason, and a
guard. The full list of reasons is in each module's reference.

| Module                                                             | Fails when                                                          | Example reasons                                     |
| ------------------------------------------------------------------ | ------------------------------------------------------------------- | --------------------------------------------------- |
| [`PolicyViolationError`](../../reference/policy-violation-error.md) | A session would refuse an operation or signature                  | `CallNotAllowed`, `SpendLimitExceeded`, `SessionExpired` |
| [`GrantError`](../../reference/grant-error.md)                    | A grant is malformed, altered, or can't do what was asked           | `Malformed`, `DigestMismatch`, `ChainNotCovered`    |
| [`SessionError`](../../reference/session-error.md)                | A session can't be built or is refused by `Session.validate`        | `InvalidSession`, with every problem                |
| [`SessionKeyError`](../../reference/session-key-error.md)         | A session key is invalid                                            | `InvalidAddress`, `InvalidThreshold`                |
| [`AccountError`](../../reference/account-error.md)                | An account isn't supported, or its owner can't sign                 | `NotSupported`, `SigningFailed`, `SessionsNotInstalled` |
| [`KeystoreError`](../../reference/keystore-error.md)              | A key store can't create, find or sign with a key                   | `NotFound`, `Locked`, `ApprovalRequired`            |
| [`ChainError`](../../reference/chain-error.md)                    | A request to the chain's node fails                                 | `Transport`, `Rpc`, `Reverted`, `Timeout`           |
| [`BundlerError`](../../reference/bundler-error.md)                | A bundler rejects or loses an operation                             | `Rejected`, `Unsupported`, `Dropped`                |
| [`PaymasterError`](../../reference/paymaster-error.md)            | A paymaster refuses to sponsor                                      | `PolicyInactive`, `InsufficientBalance`, `BundlerBound` |
| [`CompatError`](../../reference/compat-error.md)                  | An account, bundler and paymaster combination can't work            | `Incompatible`                                      |
| [`SerializationError`](../../reference/serialization-error.md)    | `NameraError.fromJSON` reads something that isn't a serialized error | `Malformed`, `VersionUnsupported`                  |

Each reason has a `message` and a `hint` saying what to do about it. The family's `metaMessages` name where the
failure happened, such as the method and chain, and end with that hint.

## NameraError

`NameraError` is not a base class. It is a module that holds what every family shares:

- the `NameraError` type, the union of every family;
- `NameraError.isNameraError`, a guard for any family;
- `NameraError.decode`, which turns a failed viem call into the Namera error it stands for;
- `NameraError.toJSON` and `NameraError.fromJSON`, which send an error to another process and rebuild it there.

Every family has viem's `BaseError` fields: `shortMessage`, `details`, `docsPath`, `metaMessages` and `version`. Code
written for viem's errors reads Namera's the same way. The guards work across duplicate copies of the package, where
`instanceof` would fail.

Raw viem and ox errors never escape: the SDK translates them into a Namera error, usually a `ChainError`, and keeps
the original as its `cause`. Endpoints in messages never show credentials: API keys and query strings are removed.

## PolicyViolationError

A `PolicyViolationError` says what a session would refuse, found before the session key signs. Unlike the other
families, it can carry several reasons: `violations` lists every one, and `reason` is the first.

| Reason                | The session would refuse because                                         |
| --------------------- | ------------------------------------------------------------------------ |
| `CallNotAllowed`      | No policy allows the call's contract and function                        |
| `ArgumentRejected`    | The call's arguments or value break its conditions, or an approval breaks `Policy.approvals` |
| `SpendLimitExceeded`  | The calls would spend more of a token than is left this period           |
| `ValueLimitExceeded`  | The calls would send more native currency than is left this period       |
| `RateLimited`         | The session has sent as many operations as this period allows            |
| `GasLimitExceeded`    | The operation's worst-case gas cost is more than is left this period     |
| `SignatureNotAllowed` | No signing policy allows the signature                                   |
| `PaymasterNotAllowed` | The operation names a paymaster, and the session isn't `sponsored`       |
| `SessionExpired`      | The session's window has ended                                           |
| `SessionNotYetValid`  | The session's window hasn't started                                      |
| `SessionNotEnabled`   | A signature needs the session enabled on the chain, and it isn't yet     |
| `SessionRevoked`      | The session was removed, or its enable signature spent                   |

Limit reasons carry numbers: `SpendLimitExceeded` has `token`, `attempted`, `remaining` and `resetsAt`, in seconds.
The SDK's check reads usage from the chain, but it is advisory: the contracts decide. When an operation is refused on
chain instead, `NameraError.decode` turns the bundler's error into a `PolicyViolationError` where the revert says
enough, and a `BundlerError` (`Rejected`) otherwise.

## The Promise API throws

In the Promise API, an asynchronous function rejects with the Namera error, and a synchronous one, such as
`Session.from` or `Grant.parse`, throws it. An aborted `signal` rejects with the signal's reason instead. Match with
the family's guard, then switch on the reason's tag:

```ts
// parse.ts
import { Grant, GrantError } from "@namera-ai/sdk"

try {
  Grant.parse("nmr1_not-a-grant")
} catch (error) {
  if (!GrantError.isGrantError(error)) throw error
  switch (error.reason._tag) {
    case "Malformed":
      console.log(error.shortMessage)
      console.log(error.metaMessages)
      break
    case "VersionUnsupported":
      console.log("This grant needs a newer SDK")
      break
    default:
      throw error
  }
}
```

```text
The input is not a grant: expected JSON or a grant token
[
  'Hint: Pass the grant as `Grant.serialize` wrote it: its JSON or its `nmr1_` token.'
]
```

TypeScript narrows `error.reason` on each `case`, so a reason's own fields, such as `remaining` on
`SpendLimitExceeded`, are typed there. `instanceof GrantError.GrantError` works too, within one copy of the package.

## The Effect API types them

In the Effect API, every function that can fail returns an `Effect` whose error channel lists the families it can
fail with. The instances are the same as the Promise API's, so the same guards work. Handle a family with
`Effect.catchTag`, or one reason of a family with `Effect.catchReason`:

```ts
// parse-effect.ts
import { Grant } from "@namera-ai/sdk/effect"
import { Effect } from "effect"

const program = Grant.parse("nmr1_not-a-grant").pipe(
  Effect.map((grant) => grant.id),
  Effect.catchReason("GrantError", "Malformed", (reason) => Effect.succeed(`Not a grant: ${reason.message}`))
)

console.log(await Effect.runPromise(program))
```

```text
Not a grant: The input is not a grant: expected JSON or a grant token
```

The program's type shows what is left to handle: after `Effect.catchTag("GrantError", …)`, `GrantError` is gone from
its error type. See [The Effect API](./the-effect-api.md).

## Errors across processes

`NameraError.toJSON` writes an error as plain, versioned JSON, for an agent tool's result, a worker's message or an
EIP-1193 provider's error `data`. `NameraError.fromJSON` rebuilds it on the other side as the same family and reason
classes, so the guards, `instanceof` and `Effect.catchReason` still work. The JSON never holds keys, signatures or
credentials.

## Next steps

- [Handle errors](./handle-errors.md): react to each error your agent can hit.
- [Check calls before sending](./check-calls-before-sending.md): find violations without a key.
- [NameraError reference](../../reference/namera-error.md): `decode`, `toJSON` and `fromJSON`.
