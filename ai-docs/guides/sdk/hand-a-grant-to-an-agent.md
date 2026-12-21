# Hand a grant to an agent

Serialize a Namera grant as JSON or an nmr1_ token with Grant.serialize, send it to the AI agent, and parse it back with Grant.parse on the agent's side.

This guide serializes a grant on the owner's side and parses it on the agent's side.

## Prerequisites

- A grant. See [Create a grant](./create-a-grant.md).

## Serialize the grant

`Grant.serialize` writes a grant as canonical JSON, or as a compact `nmr1_` token.

```ts
// share.ts
import { Grant } from "@namera-ai/sdk"

import { grant } from "./grant.ts"

const token = Grant.serialize(grant, { format: "token" })
const json = Grant.serialize(grant)

token.startsWith("nmr1_") // => true
```

The token is the canonical JSON, compressed and base64url-encoded. It fits a link, an environment variable or a QR
code.

The JSON is canonical: keys are sorted, and bigints are written as `{ "$n": "…" }`. Serializing the same grant
always gives the same text, so you can store it and compare it.

`format` defaults to `"json"`.

## Parse it on the agent's side

`Grant.parse` reads the JSON, the token, or a grant value, and checks its shape, version and session.

```ts
// received.ts
import { Grant } from "@namera-ai/sdk"

export const grant = Grant.parse(process.env.GRANT_TOKEN)

grant.session.signer // => { type: "ecdsa", threshold: 1, signers: ["0x405632A8d8dD808327Ef07541995c7bB430882f8"] }
```

`Grant.parse` rebuilds the session and checks it matches the grant's id. It refuses unknown fields, so a grant with
extra data in it doesn't parse.

Parsing doesn't check the owner's signature. Run `Grant.verify` on the agent's chain before relying on a grant from a
channel you don't control. See [Create a grant](./create-a-grant.md#verify-a-grant).

## What is safe to share

A grant never holds a secret. It names the session key by its public address or passkey, and carries the session,
the account, and each chain's contracts, enable nonce, digest and owner's signature.

Anyone with a grant can read what it allows (`Grant.describe`) and track it (`Grant.getStatus`). Only the session
key can sign the agent's operations.

> **Never send the session key with the grant**
>
> **The grant and the session key together let anyone act as the agent.** Keep the session key on the agent's host,
> and send only the grant. See [Store keys safely](./store-keys-safely.md).

A grant does show who the agent pays and how much it may spend. Treat it as private to the owner and the agent when
that matters, even though it can't be used alone.

## Troubleshooting

### `GrantError` (`Malformed`)

The input isn't a grant: not JSON or a token, a field is missing or unknown, or the session doesn't match the grant's
id. Pass the grant as `Grant.serialize` wrote it. With `recreate: true`, the grant was made for 2.0.0-rc.0's session
contracts: create a new grant.

### `GrantError` (`VersionUnsupported`)

The grant's `version` isn't 1. Upgrade `@namera-ai/sdk`.

## Next steps

- [Act as the agent](./act-as-the-agent.md) Turn the grant into a viem account and send an operation.
- [Check calls before sending](./check-calls-before-sending.md) Test calls against the grant without a key.
- [Grant reference](../../reference/grant.md) Every function and type of the `Grant` module.
