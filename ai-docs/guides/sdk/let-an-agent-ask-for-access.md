# Let an agent ask for access

Have an AI agent propose the session it needs as a Namera grant request with GrantRequest.create, then review, tighten and sign it with Grant.create.

This guide has the agent propose a session as a grant request, and the owner review it and create the grant.

A **grant request** is an agent's proposal of the session it needs, for the owner to approve. It is plain data with
no secret in it, and it grants nothing: the owner signs whatever session they choose. `GrantRequest` is
`@stability experimental`: its API can change in a minor release.

## Prerequisites

- On the agent's side, a session key whose address is in `AGENT_ADDRESS`. See
  [Create a session key](./create-a-session-key.md).
- On the owner's side, the owner's account. See [Create a grant](./create-a-grant.md).

## Propose a session

The agent builds the session it needs, with its own session key, and wraps it in a request.

```ts
// request.ts
import { GrantRequest, Policy, Session, SessionKey } from "@namera-ai/sdk"
import { type Address, parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254"

const request = GrantRequest.create({
  session: Session.from({
    signer: SessionKey.ecdsa(process.env.AGENT_ADDRESS as Address),
    validUntil: Session.expiresIn({ days: 7 }),
    policies: [
      Policy.erc20Transfer({ token: USDC, to: [merchant], amount: { lte: parseUnits("50", 6) } }),
      Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" }),
      Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
    ]
  }),
  account: "0x54d67428C78F7Aed6cDD916798b6a370B70405D4",
  chainIds: [84532],
  requester: { name: "Checkout agent", url: "https://agent.example" },
  reason: "Pay merchant invoices, up to 200 USDC a day.",
  expiresAt: Session.expiresIn({ hours: 1 })
})

export const token = GrantRequest.serialize(request, { format: "token" })

token.startsWith("nmrq1_") // => true
```

Only `session` is required. `account` and `chainIds` say where the agent wants the session, `requester` and `reason`
say who asks and why, and `expiresAt` says until when the request is worth answering, in seconds.

`GrantRequest.serialize` writes canonical JSON by default, or an `nmrq1_` token for a link or a QR code. Send it to
the owner any way you like: it holds no secret.

`GrantRequest.create` throws `SessionError` (`InvalidSession`) for a malformed account, chain id, requester or expiry.

## Review the request

The owner parses the request and describes it in plain language.

```ts
// review.ts
import { GrantRequest } from "@namera-ai/sdk"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

export const request = GrantRequest.parse(process.env.GRANT_REQUEST)

console.log(GrantRequest.describe(request, { tokens: { [USDC]: { symbol: "USDC", decimals: 6 } } }).join("\n"))
```

```txt
Checkout agent (https://agent.example) asks for a session on 0x54d67428C78F7Aed6cDD916798b6a370B70405D4 on chain 84532.
Reason given: Pay merchant invoices, up to 200 USDC a day.
The request expires at 2026-12-07T10:30:00.000Z.
Signed by the session key 0x405632A8d8dD808327Ef07541995c7bB430882f8.
Valid from now until 2026-12-14T09:30:00.000Z.
May spend at most 200 USDC per day (UTC), transfers and approvals counted.
May transfer USDC (0x036CbD53842c5426634e7929541eC2318f3dCF7e), where to is 0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254 and amount is at most 50 USDC.
May use at most 0.01 native of gas per day (UTC), sponsored operations included.
```

`GrantRequest.parse` reads the JSON, the token, or the value itself. It checks every field and rebuilds the session,
so the lines describe what the session allows, not what the agent says it allows.

The requester's name, URL and reason are the agent's own words. Nothing checks them.

Parsing doesn't refuse an expired request. Compare `request.expiresAt` with `Session.now()` before you act on it.

> **Read the session, not the reason**
>
> **Signing a request's session gives the agent everything its policies allow.** Approve only what the described lines
> allow, and tighten the session when it asks for more than the task needs.

## Create the grant

The owner signs the session as it is, or a tightened copy, with `Grant.create`.

```ts
// approve.ts
import { Grant, Policy, Session } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

import { account } from "./account.ts"
import { request } from "./review.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254"

const session = Session.from({
  ...request.session,
  validUntil: Session.expiresIn({ days: 3 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [merchant], amount: { lte: parseUnits("50", 6) } }),
    Policy.spend({ token: USDC, amount: parseUnits("100", 6), period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

const grant = await Grant.create({ account, session })

export const grantToken = Grant.serialize(grant, { format: "token" })
```

The tightened session keeps the agent's session key and salt, halves the daily budget, and shortens the window to three days.

To sign the session as proposed, pass `request.session` to `Grant.create` directly.

Check that `request.account` is the owner's account and `request.chainIds` are chains you mean to cover. The grant
covers the chains of the accounts you pass, whatever the request asked for.

## Send the grant back

The owner sends `grantToken` to the agent, which parses it with `Grant.parse`. See
[Hand a grant to an agent](./hand-a-grant-to-an-agent.md).

## Troubleshooting

### `GrantError` (`Malformed`)

The input isn't a grant request: an unknown or invalid field, a `requester.url` that isn't http(s), or a session that
can't be rebuilt. Ask the agent to build the request with `GrantRequest.create`.

### `GrantError` (`VersionUnsupported`)

The request is of a version this SDK doesn't read. Upgrade `@namera-ai/sdk`.

### `SessionError` (`InvalidSession`) from `Grant.create`

`Session.validate` refused the proposed session, for example one without a gas limit. Tighten or fix the session
before you sign it.

## Next steps

- [Create a grant](./create-a-grant.md) Every option of `Grant.create`, and how to verify a grant.
- [Import an ERC-7715 request](./import-an-erc-7715-request.md) Read the standard's permission requests instead.
- [Act as the agent](./act-as-the-agent.md) What the agent does with the grant.
