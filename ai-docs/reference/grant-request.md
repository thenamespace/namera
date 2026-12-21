# GrantRequest

Grant requests: an agent asks an owner for a session.

The agent proposes its session key and the policies it needs,
on which account and chains and why; the owner reviews the request, may tighten the session, and signs a grant with
`Grant.create`.

**Details**

A request is plain data with no secret in it, serialized to JSON or a compact `nmrq1_` token for a link or a QR
code. Nothing in it is trusted: `GrantRequest.parse` rebuilds the session and checks every field, and the owner signs
whatever session they choose, so a request can only ask.

```ts
import { GrantRequest } from "@namera-ai/sdk"
```

## Models

### GrantRequest

`Since 2.0.0` `Experimental`

A grant request: the proposed session (with the agent's session key), and optionally the account and chains it asks
for, who asks, why, and until when the request is worth answering (seconds).

```ts
export type GrantRequest = internal.GrantRequest
```

## Guards

### isGrantRequest

`Since 2.0.0` `Experimental`

Checks whether a value is a `GrantRequest` (its shape; `parse` checks its contents).

```ts
export declare const isGrantRequest: (u: unknown) => u is GrantRequest
```

## Constructors

### create

`Since 2.0.0` `Experimental`

Builds a request for a session the agent proposes.

**Gotchas**

Throws `SessionError` (`InvalidSession`) for a malformed account, chain ids, requester or expiry.

```ts
export function create(options: create.Options): GrantRequest
```

```ts
import { GrantRequest, Policy, Session, SessionKey } from "@namera-ai/sdk"

declare const agentAddress: `0x${string}`
declare const USDC: `0x${string}`

const request = GrantRequest.create({
  session: Session.from({
    signer: SessionKey.ecdsa(agentAddress),
    validUntil: Session.expiresIn({ days: 7 }),
    policies: [
      Policy.erc20Transfer({ token: USDC }),
      Policy.spend({ token: USDC, amount: 50_000000n, period: "day" }),
      Policy.gas({ maxCost: 10n ** 16n, period: "day" })
    ]
  }),
  chainIds: [8453],
  requester: { name: "Research agent" },
  reason: "Pay for API calls, up to 50 USDC a day."
})
const token = GrantRequest.serialize(request, { format: "token" }) // "nmrq1_…"
```

#### `create.Options`

The proposed session, and optionally the account and chains asked for, who asks, why, and the request's expiry.

| Name | Type | Description |
| --- | --- | --- |
| `session` | `Session.Session` |  |
| `account?` | `` `0x${string}` \| undefined `` |  |
| `chainIds?` | `ReadonlyArray<number> \| undefined` |  |
| `requester?` | `{ readonly name?: string \| undefined readonly url?: string \| undefined } \| undefined` |  |
| `reason?` | `string \| undefined` |  |
| `expiresAt?` | `number \| undefined` |  |

## Conversions

### serialize

`Since 2.0.0` `Experimental`

Serializes a request: canonical JSON (the default), or a compact `nmrq1_` token for a link or a QR code.

```ts
export declare const serialize: (request: GrantRequest, options?: {
  readonly format?: "json" | "token" | undefined
}) => string
```

### parse

`Since 2.0.0` `Experimental`

Reads a request from its JSON, its token, or the value itself, checking every field and rebuilding its session.

**Gotchas**

Throws `GrantError` (`Malformed`, `VersionUnsupported`) for anything else.

```ts
export function parse(input: unknown): GrantRequest
```

#### `parse.ErrorType`

The errors `GrantRequest.parse` can throw.

```ts
export type ErrorType = GrantError.GrantError
```

## Utils

### describe

`Since 2.0.0` `Experimental`

Describes a request in plain language for the owner's review: who asks and why, for which account and chains, until
when, then what the session allows (recomputed from its policies).

```ts
export declare const describe: (request: GrantRequest, options?: Session.describe.Options) => ReadonlyArray<string>
```
