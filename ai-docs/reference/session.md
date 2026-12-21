# Session

Sessions: what an agent's session key may do, for how long, under which policies.

**Details**

A session is a signer (the agent's `SessionKey`), a time window and a list of `Policy` values. Building one does
no I/O. `Session.validate` reports every problem with stable codes, `Session.describe` says what the session
allows in plain language, and the session compiles to Namera's Smart Sessions and policy contracts, the same on
every chain.

```ts
import { Session } from "@namera-ai/sdk"
```

## Models

### Session

`Since 2.0.0` `Experimental`

A session, normalised by `Session.from`: policies sorted and deduplicated, a salt always set.

```ts
export type Session = core.Session
```

### SmartSession

`Since 2.0.0` `Experimental`

Smart Sessions' `Session` struct, with the field names of its ABI: what `enableSessions` takes and the owner's
signature covers.

```ts
export type SmartSession = compile.Compiled
```

## Guards

### isSession

`Since 2.0.0` `Experimental`

Checks whether a value is a `Session`.

```ts
export declare const isSession: (u: unknown) => u is Session
```

## Constructors

### from

`Since 2.0.0` `Experimental`

Builds a session from its signer, window and policies, and normalises it: policies sorted and deduplicated, a
random salt unless one is given.

**Details**

`validUntil` is required: a session without an end needs `validUntil: "never"` with `unsafe: true`. `validAfter`
defaults to 0 (valid at once). `label` stays off chain.

`sponsored: true` lets the session's operations use a paymaster (any: Circle's USDC paymaster or a sponsor). It is
`false` by default, and Smart Sessions then refuses every operation that names a paymaster
(`PolicyViolationError` `PaymasterNotAllowed`); it is part of the session, so changing it takes a new grant. The
bundler helpers refuse such an agent with a paymaster before signing (`CompatError` `SESSION_NOT_SPONSORED`), and
`Session.validate` warns given `paymaster`.

**Gotchas**

Throws `SessionError` (`InvalidSession`) listing every malformed part, such as an invalid address, an unknown
function or argument, or a condition on a dynamic argument. A well-formed session can still be refused by
`Session.validate`.

The session's id commits to its signer and `salt`, not its policies: two grants made with one signer and one
`salt` before either is used are interchangeable on chain, and whoever relays the agent's first operation can send
either. Leave `salt` random, or revoke the first grant (`Grant.revoke`) before granting the second.

```ts
export function from(options: from.Options): Session
```

```ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"

const USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"], amount: { lte: 50_000000n } }),
    Policy.spend({ token: USDC, amount: 200_000000n, period: "day" }),
    Policy.rateLimit({ count: 20, period: "hour" }),
    Policy.gas({ maxCost: 10n ** 16n, period: "day" })
  ],
  label: "checkout agent"
})

session.policies.length // => 4
Session.validate(session).ok // => true
```

#### `from.Options`

The session's signer, window, policies, and whether it may use a paymaster.

| Name | Type | Description |
| --- | --- | --- |
| `signer` | `SessionKey.SessionKey` |  |
| `policies` | `ReadonlyArray<Policy.Policy>` |  |
| `validAfter?` | `number \| undefined` |  |
| `validUntil` | `number \| "never"` |  |
| `salt?` | `` `0x${string}` \| undefined `` |  |
| `sponsored?` | `boolean \| undefined` |  |
| `unsafe?` | `boolean \| undefined` |  |
| `label?` | `string \| undefined` |  |

#### `from.ErrorType`

The errors `Session.from` can throw.

```ts
export type ErrorType = SessionError.SessionError
```

### fromErc7715

`Since 2.0.0` `Experimental`

Reads an ERC-7715 permission request (`wallet_requestExecutionPermissions`) into a session for its session account,
so apps that speak the standard can ask a Namera account for permissions.

**Details**

Accepts the EIP's shape (`chainId` as hex, `to`, an `expiry` rule) and MetaMask's Advanced Permissions (`chainId` as
a number, `signer.data.address`, a top-level `expiry`, bigint amounts). Each supported type becomes a transfer policy
and a limit:

| ERC-7715 type            | Policies                                                         |
| ------------------------ | ---------------------------------------------------------------- |
| `native-token-allowance` | `Policy.nativeTransfer` to `recipients`, `Policy.value` lifetime |
| `native-token-periodic`  | the same, `Policy.value` per `periodDuration` seconds            |
| `erc20-token-allowance`  | `Policy.erc20Transfer` of the token, `Policy.spend` lifetime     |
| `erc20-token-periodic`   | the same, `Policy.spend` per `periodDuration` seconds            |

`startTime` becomes `validAfter`, the expiry `validUntil`, and `gas` (required: every session needs a gas limit) is
added. Returns the session, its chain, the account it asks for (`from`), the justification and whether the request
allows adjustments; the owner then signs it with `Grant.create`, or a tightened one if adjustments are allowed.

**Gotchas**

- Throws `SessionError` (`InvalidSession`): `UNSUPPORTED_PERMISSION` for streams, `token-approval-revocation` and any
  other type; `INVALID_DATA` for a malformed request, a request without an expiry (pass `validUntil`), and a native
  permission without `recipients` (Namera sends native value to listed addresses only).
- Periods are aligned to multiples of their length since 1970 (UTC), not to `startTime`.

```ts
export function fromErc7715(request: fromErc7715.Request, options: fromErc7715.Options): fromErc7715.Result
```

```ts
import { Policy, Session } from "@namera-ai/sdk"

const { session, chainId } = Session.fromErc7715(
  {
    chainId: 8453,
    signer: { type: "account", data: { address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8" } },
    expiry: 2_000_000_000,
    permission: {
      type: "erc20-token-periodic",
      isAdjustmentAllowed: true,
      data: {
        tokenAddress: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
        periodAmount: 10_000000n,
        periodDuration: 86400,
        justification: "Pay subscriptions"
      }
    }
  },
  { gas: Policy.gas({ maxCost: 10n ** 16n, period: "day" }) }
)
```

#### `fromErc7715.Request`

An ERC-7715 permission request, as the EIP and MetaMask's Advanced Permissions write it.

```ts
export type Request = erc7715.Erc7715Request
```

#### `fromErc7715.Options`

What the request doesn't say: the gas limit (`Policy.gas`), the recipients of native transfers (and of ERC-20
transfers, which are otherwise to anyone), a usage key for the limit, whether a paymaster may pay, and the end of
the session when the request has no expiry.

| Name | Type | Description |
| --- | --- | --- |
| `gas` | `Policy.Policy & { readonly type: "gas" }` |  |
| `recipients?` | ``ReadonlyArray<`0x${string}`> \| undefined`` |  |
| `usageKey?` | `` `0x${string}` \| undefined `` |  |
| `sponsored?` | `boolean \| undefined` |  |
| `validUntil?` | `number \| undefined` |  |

#### `fromErc7715.Result`

The session, the chain it was asked on, the account asked for (`from`), the justification, and whether the
request lets the owner adjust it.

```ts
export type Result = erc7715.Erc7715Session
```

## Utils

### validate

`Since 2.0.0` `Experimental`

Checks a session against the contracts' rules and Namera's safety rules, and reports everything at once:
`problems` (errors with stable codes) that make the session unusable or not what it says, and `warnings` worth a
second look. `ok` is true without problems.

**Details**

Errors include sessions without call policies, empty or past windows, two limits of one kind, two policies on one
call, forbidden targets, oversized signer configs, personal-message signing, and execution policies without rate
and gas limits. With `account`, a session signing for the account's own domain is refused too. Warnings include
unconditioned address and amount arguments, `Policy.call`, `Policy.anyCall`, sessions over 90 days or without an
end, and, given a paymaster (`paymaster`), a session made without `sponsored: true` (`SESSION_NOT_SPONSORED`) and,
for Circle's, one that can't sign its USDC permit (`SESSION_PERMIT_REQUIRED`).

```ts
export function validate(session: Session, options?: validate.Options): validate.ReturnType
```

#### `validate.Options`

The account the session is for, when known, the time to check against (default: now), and the paymaster and
chain the agent will use.

| Name | Type | Description |
| --- | --- | --- |
| `account?` | `` `0x${string}` \| undefined `` |  |
| `now?` | `number \| undefined` |  |
| `paymaster?` | `Paymaster.Paymaster \| Paymaster.Vendor \| undefined` | The paymaster the agent will use: with Circle's, a session that can't sign its permit gets a warning. |
| `chainId?` | `number \| undefined` | The chain the agent will act on, for chain-specific checks such as Circle's USDC. |

#### `validate.ReturnType`

Whether the session is usable, its problems and its warnings.

| Name | Type | Description |
| --- | --- | --- |
| `ok` | `boolean` |  |
| `problems` | `ReadonlyArray<SessionError.Problem>` |  |
| `warnings` | `ReadonlyArray<SessionError.Problem>` |  |

### describe

`Since 2.0.0` `Experimental`

Describes a session in plain language, one line each for its signer, window, sponsorship and policies, for owner
confirmation screens and agent prompts.

**Details**

Token amounts show in raw units unless `tokens` gives the token's symbol and decimals.

```ts
export function describe(session: Session, options?: describe.Options): ReadonlyArray<string>
```

#### `describe.Options`

Token symbols and decimals to format amounts with, by token address.

| Name | Type | Description |
| --- | --- | --- |
| `tokens?` | `DescribeCore.Tokens \| undefined` |  |
| `chainId?` | `number \| undefined` | The chain the session is for, when known: native amounts are named in its currency (USDC on Arc, POL on Polygon) instead of "native". |

## Getters

### getPermissionId

`Since 2.0.0` `Experimental`

Returns the session's on-chain id, computed as Smart Sessions does from the session validator, the session key's
config and the salt. It is the same on every chain.

```ts
export declare const getPermissionId: (session: Session) => `0x${string}`
```

### now

`Since 2.0.0` `Experimental`

Returns the current time in whole seconds, the unit of a session's `validAfter` and `validUntil`.

**When to use**

Use to start a session now or to compute its expiry, for example `Session.now() + 3600` for one hour.

```ts
export function now(): now.ReturnType
```

```ts
import { Session } from "@namera-ai/sdk"

const validAfter = Session.now()
const validUntil = validAfter + 3600

Number.isInteger(validUntil) // => true
```

#### `now.ReturnType`

The current time in whole seconds since the Unix epoch.

```ts
export type ReturnType = number
```

### expiresIn

`Since 2.0.0` `Experimental`

Returns a `validUntil` that long from now, in whole seconds.

```ts
export function expiresIn(options: expiresIn.Options): number
```

```ts
import { Session } from "@namera-ai/sdk"

Session.expiresIn({ days: 7 }) > Session.now() // => true
```

#### `expiresIn.Options`

How long from now: days, hours, minutes and seconds, added up.

| Name | Type | Description |
| --- | --- | --- |
| `days?` | `number \| undefined` |  |
| `hours?` | `number \| undefined` |  |
| `minutes?` | `number \| undefined` |  |
| `seconds?` | `number \| undefined` |  |

## Conversions

### toSmartSession

`Since 2.0.0` `Experimental`

Compiles a session to Smart Sessions' `Session` struct: its session validator and config, an action per allowed
call with its policies, user operation policies for the limits (and SessionHook for execution policies), ERC-1271
policies and ERC-7739 contents for signing, and its window.

**When to use**

Use to enable a session yourself, such as with `SmartSession.enableSessions` from the account; grants do it for
you.

```ts
export declare const toSmartSession: (session: Session) => SmartSession
```

```ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"

const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: 2_000_000_000,
  policies: [Policy.nativeTransfer({ to: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65" })]
})
const struct = Session.toSmartSession(session)

struct.actions[0]?.actionTargetSelector // => "0xffffffff"
struct.validUntil // => 2_000_000_000
```
