# Grants

What a Namera grant is: a session bound to a smart account by the owner's EIP-712 signature, how it serializes as JSON or an nmr1_ token, and what it can't do.

A **grant** is a session bound to an account by the owner's signature. It lets one agent use one session on one
account, on one or more chains. It is plain data: the agent receives it as a token or as JSON, and it never holds a
private key.

```text
 grant (version 1)
 ├─ id             the session's permission id
 ├─ account        eip155:84532:0x2cda6f1Ed96D71bc6e0F71f44d70b9923E1B6dcc
 ├─ accountType    kernel 3.3, and the factory call while the account is undeployed
 ├─ session        session key (public), window, policies, salt
 ├─ chains[]       one entry per chain
 │   ├─ chain           eip155:84532
 │   ├─ contracts       Smart Sessions, validators and policy contracts on that chain
 │   ├─ nonce           the enable nonce the owner signed
 │   ├─ sessionDigest   the session as compiled on that chain
 │   └─ signature       the owner's signature on that chain
 └─ summary        plain-language lines, for display only
```

## Creating a grant

`Grant.create` validates the session and refuses it on problems. It reads each chain's enable nonce, then has the
owner sign through the account. Nothing is sent on chain, and creating a grant costs no gas.

```ts
// grant.ts
import { Grant } from "@namera-ai/sdk"

import { account } from "./account.ts"
import { session } from "./session.ts"

const grant = await Grant.create({ account, session })

console.log(grant.id)
console.log(grant.chains.map((chain) => chain.chain))
```

```text
0x2632789d3443436eb22c5e808cffd34b41f91b0265e7b3bf2a9d594e27a4504d
[ 'eip155:84532' ]
```

`account.ts` and `session.ts` are the files from the [Quickstart](./quickstart.md). `grant.id` is the session's
**permission id**: a hash of the session validator, the session key's config and the session's salt, the same on
every chain. See [Create a grant](./create-a-grant.md).

## What the owner signs

The owner signs EIP-712 typed data, `MultiChainSession`, in the domain `{ name: "SmartSession", version: "1" }`. The
domain has no chain id, so one structure lists every chain of the grant. For each chain it covers:

- the account's address;
- the compiled session: its actions and their policies, its limits, its signing policies, and whether it may use a
  paymaster;
- the session validator and its config, which names the session key;
- the salt and the window, `validAfter` and `validUntil`;
- the Smart Sessions contract's address;
- the enable nonce.

The owner signs it through the account's ERC-1271. Kernel wraps the hash in its own domain, which includes the chain
id, so the owner signs once per chain of the grant. See [Multichain grants](./multichain-grants.md).

Smart Sessions checks the signature when the session is enabled. Any change to the session, such as a higher
limit or another recipient, changes the digest and fails that check.

To sign outside the SDK, such as on a hardware wallet or with a co-signing service, `Grant.prepare` returns the typed data to
sign, and `Grant.from` assembles the grant from the signature.

## Serialization

A grant serializes two ways, and `Grant.parse` reads both:

- **JSON** is canonical: the same grant always gives the same text. Bigints are written as `{ "$n": "<decimal>" }`.
- **The token** is that JSON compressed with FastLZ and encoded in base64url, prefixed `nmr1_`, for a link, a QR code
  or an environment variable.

```ts
// token.ts
import { Grant } from "@namera-ai/sdk"

import { account, client } from "./account.ts"
import { session } from "./session.ts"

const grant = await Grant.create({ account, session })
const token = Grant.serialize(grant, { format: "token" })
const json = Grant.serialize(grant, { format: "json" })

const parsed = Grant.parse(token)
await Grant.verify(client, parsed)

console.log(token.startsWith("nmr1_"), token.length < json.length)
console.log(Grant.serialize(parsed, { format: "json" }) === json)
```

```text
true true
true
```

`Grant.parse` checks the grant's shape, version and session, and refuses unknown fields with `GrantError`
(`Malformed`, `VersionUnsupported`). It does not check the signature. `Grant.verify` checks each chain's session
digest and the owner's signature through the account, with ERC-6492 while the account is undeployed. It rejects with
`GrantError` (`DigestMismatch`) for an altered grant and `InvalidSignature` for a signature the account doesn't accept.

`summary` is for display only. `Grant.describe` recomputes the lines from the grant's policies and never trusts the
stored summary.

## What a grant does not do

- **It doesn't send anything.** Creating a grant changes nothing on chain. The session is enabled by the agent's
  first operation on each chain, or by the owner with `Grant.install`.
- **It doesn't hold a secret.** A grant names the agent's public key only. Without the session key, a grant can't
  act, so the token is not a password. Treat it as sensitive anyway: with the key, it is the agent's access.
- **It doesn't reserve funds.** Limits cap what the agent may spend. They don't set money aside, and a call fails if
  the account's balance is too low.
- **It doesn't cover other chains.** A grant works only on the chains the owner signed for.
- **It doesn't change after signing.** To change the policies or the window, the owner sends an owner operation
  (`Grant.update`, `Grant.extend`, `Grant.renew`), which returns a new grant.
- **Unused doesn't mean ended.** An unused grant can be enabled until its window ends. Revoke a grant
  you no longer need with `Grant.revoke`, used or not.

> **Two grants with one key and one salt are interchangeable**
>
>   **Before either is used, whoever relays the agent's first operation can enable either grant.** Leave the session's
>   `salt` random, or revoke the first grant before you sign the second.

## Grant requests

An agent can propose the session it needs as a **grant request**. The owner reviews it, may tighten it, and signs a
grant. A request can only ask: `GrantRequest.parse` checks every field and rebuilds the session. See
[Let an agent ask for access](./let-an-agent-ask-for-access.md).

## Next steps

- [Create a grant](./create-a-grant.md): sign a session for an agent.
- [Hand a grant to an agent](./hand-a-grant-to-an-agent.md): send the token safely.
- [The grant lifecycle](./grant-lifecycle.md): from created to revoked.
- [Grant reference](../../reference/grant.md): every function of the `Grant` module.
