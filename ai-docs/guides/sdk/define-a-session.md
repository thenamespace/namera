# Define a session

Define what an AI agent's session key may do with Namera's Session.from: a time window and policies, checked by Session.validate, read by Session.describe.

This guide builds a session with `Session.from`, checks it with `Session.validate` and turns it into plain language
with `Session.describe`.

`Session` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- The SDK installed: [Installation](./installation.md).
- The address of the agent's session key: [Create a session key](./create-a-session-key.md).

## Build the session

A **session** is a session key, a time window and a list of policies. `Session.from` takes all three and returns a
plain value.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC on Base Sepolia
const agent = "0x70997970C51812dc3A010C7d01b50e0d17dc79C8" // the agent's session key address
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

export const session = Session.from({
  signer: SessionKey.ecdsa(agent),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: merchant, amount: { lte: parseUnits("50", 6) } }),
    Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" }),
    Policy.rateLimit({ count: 20, period: "hour" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ],
  label: "checkout agent"
})

session.policies.length // => 4
session.validAfter // => 0
session.sponsored // => false
```

The agent may transfer USDC to one merchant, at most 50 USDC per transfer and 200 USDC per day. It may send 20
operations an hour and spend 0.01 ETH of gas a day.

`Session.from` does no I/O. It sorts the policies, drops exact duplicates and sets a random 32-byte `salt`.

It throws `SessionError` (`InvalidSession`) when the input is malformed, such as an invalid address, an unknown
period or a condition on an argument that can't take one. The error lists every problem at once.

`label` stays off chain. Use it to name the session in your own records.

## Set the time window

`validUntil` is required. It is a Unix time in whole seconds, the unit `Session.now()` returns.

```ts
// window.ts
import { Session } from "@namera-ai/sdk"

Session.expiresIn({ days: 7 }) // a week from now
Session.expiresIn({ hours: 1, minutes: 30 }) // 90 minutes from now
Session.now() + 3600 // one hour from now

export const validAfter = Session.now() + 86400 // starts tomorrow
export const validUntil = validAfter + 7 * 86400 // and lasts a week
```

`Session.expiresIn` adds up `days`, `hours`, `minutes` and `seconds` from now. `validAfter` defaults to 0, which
makes the session valid at once.

An operation outside the window fails with `SessionExpired` or `SessionNotYetValid`. The window is checked on chain,
so the agent can't extend it.

A session without an end takes `validUntil: "never"` and `unsafe: true`. It lasts until the owner revokes its grant,
and `Session.validate` warns with `NO_EXPIRY`.

## Allow calls and limit them

A session is deny by default: the agent may only make the calls a call policy allows. Three rules hold for every
session.

- **Deny by default.** A call no policy allows fails.
- **Every policy must pass.** A call must be allowed, and every limit must still have room.
- **Limits apply to everything they are about.** `Policy.spend({ token })` counts every transfer and approval of
  that token in the session.

A limit allows nothing by itself. A session with limits and no call policy can't do anything, so `Session.validate`
refuses it.

```ts
// no-calls.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ hours: 1 }),
  policies: [Policy.spend({ token: USDC, amount: 1_000000n, period: "day" })]
})

Session.validate(session).problems.map((problem) => problem.code)
// => ["NO_CALL_POLICY", "GAS_LIMIT_REQUIRED"]
```

Every session also needs `Policy.gas`. The agent sets each operation's fees, and without a paymaster the account pays
them. See [Cap gas](./cap-gas.md).

Each kind of policy has its own guide:

| To                                       | Use                                                     | Guide                                                      |
| ---------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------- |
| Allow calls                              | `function`, `erc20Transfer`, `call`, `anyCall`          | [Allow specific calls](./allow-specific-calls.md)     |
| Restrict arguments                       | conditions in `args`                                    | [Check call arguments](./check-call-arguments.md)     |
| Cap token spending                       | `spend`                                                 | [Limit spending](./limit-spending.md)                 |
| Cap operations                           | `rateLimit`                                             | [Limit how often](./limit-how-often.md)               |
| Cap gas                                  | `gas`                                                   | [Cap gas](./cap-gas.md)                               |
| Allow signatures                         | `signTypedData`                                         | [Control what it signs](./control-what-it-signs.md)   |
| Allow and cap approvals                  | `erc20Approve`, `approvals`                             | [Allow token approvals](./allow-token-approvals.md)   |
| Send and cap native currency             | `nativeTransfer`, `value`                               | [Send native value](./send-native-value.md)           |
| Run your own policy contract             | `custom`, `execution`                                   | [Write a custom policy](./write-a-custom-policy.md)   |

## Validate the session

`Session.validate` checks the session against the contracts' rules and Namera's safety rules. It reports everything
at once.

```ts
// validate.ts
import { Session } from "@namera-ai/sdk"

import { session } from "./session.ts"

const result = Session.validate(session)

result.ok // => true
result.problems // => []
result.warnings // => []
```

`problems` are errors: the contracts would refuse the session, or it would not do what it says. `ok` is `true` only
without problems. `Grant.create` refuses a session with problems, so the owner never signs one.

`warnings` are worth a second look, such as a transfer to any address (`UNRESTRICTED_ADDRESS_ARG`), `Policy.anyCall`
(`ANY_CALL`) or a session longer than 90 days (`LONG_SESSION`). They don't stop a grant.

Each entry has a stable `code`, a `message` and, when it is about one policy, `policy`: its index in
`session.policies`, in the order `Session.from` sorted them.

Pass what you know about where the session will run:

- `account`: the account's address. A session that signs for the account's own domain is then refused
  (`SIGNS_FOR_ACCOUNT`).
- `now`: the time to check the window against, in seconds. It defaults to now.
- `paymaster` and `chainId`: the paymaster and chain the agent will use. A session made without `sponsored: true`
  then gets `SESSION_NOT_SPONSORED`. See [Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md).

## Describe the session

`Session.describe` returns one line each for the session key, the window, sponsorship and every policy. Show it on
the owner's confirmation screen, or put it in the agent's prompt.

```ts
// describe.ts
import { Session } from "@namera-ai/sdk"

import { session } from "./session.ts"

const lines = Session.describe(session, {
  tokens: { "0x036CbD53842c5426634e7929541eC2318f3dCF7e": { symbol: "USDC", decimals: 6 } }
})

console.log(lines.join("\n"))
```

```txt
Signed by the session key 0x70997970C51812dc3A010C7d01b50e0d17dc79C8.
Valid from now until 2026-12-14T10:45:26.000Z.
May spend at most 200 USDC per day (UTC), transfers and approvals counted.
May transfer USDC (0x036CbD53842c5426634e7929541eC2318f3dCF7e), where to is 0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65 and amount is at most 50 USDC.
May send at most 20 operations per hour.
May use at most 0.01 native of gas per day (UTC), sponsored operations included.
```

Token amounts show in raw units unless `tokens` gives the token's symbol and decimals. Native amounts show in ether
units, as `native`.

> **A reused salt makes two grants interchangeable**
>
> **Whoever relays the agent's first operation can enable either grant.** The session's on-chain id commits to its
> session key and `salt`, not its policies. Leave `salt` random, or revoke the first grant before granting a second
> session with the same session key and salt.

## Options

| Option       | Type                   | Default        | Meaning                                                                                           |
| ------------ | ---------------------- | -------------- | ------------------------------------------------------------------------------------------------- |
| `signer`     | `SessionKey`           | required       | The agent's session key: `SessionKey.ecdsa`, `ecdsaThreshold`, `passkey` or `passkeyThreshold`.   |
| `policies`   | `Policy[]`             | required       | What the session allows and limits.                                                               |
| `validUntil` | `number \| "never"`    | required       | The end of the window, in seconds. `"never"` needs `unsafe: true`.                                |
| `validAfter` | `number`               | `0`            | The start of the window, in seconds. 0 is valid at once.                                          |
| `salt`       | `` `0x${string}` ``    | 32 random bytes | 32 bytes of hex, not zero. It makes the session's id unique.                                      |
| `sponsored`  | `boolean`              | `false`        | Lets the agent's operations use a paymaster. Changing it takes a new grant.                       |
| `unsafe`     | `boolean`              | `false`        | Required for `validUntil: "never"`.                                                               |
| `label`      | `string`               | none           | A name kept off chain.                                                                            |

Times are whole seconds from 0 to 2^48 − 1. See the [Session reference](../../reference/session.md#from) for every
type.

## Troubleshooting

### `SessionError` with `UNSAFE_REQUIRED`

`Session.from` refuses `validUntil: "never"` without `unsafe: true`. Set an end with `Session.expiresIn`, or pass
`unsafe: true` if the session must last until revoked.

### `SessionError` with `INVALID_TIME`

`validAfter` or `validUntil` isn't whole seconds in range, often because a value is in milliseconds. Use
`Session.now()` or `Session.expiresIn`, which return seconds.

### `EXPIRY_IN_PAST` or `EMPTY_WINDOW`

`validUntil` has passed, or `validAfter` isn't before `validUntil`. Build the window from `Session.now()` at the time
the owner signs.

### `NO_CALL_POLICY`

The session allows no call and no signature. Add a call policy, such as `Policy.erc20Transfer` or `Policy.function`.

### `GAS_LIMIT_REQUIRED`

Every session needs one `Policy.gas`. Add it with a budget the agent's operations fit in.

### `CONFLICTING_LIMITS`

The session has two `Policy.value`, `Policy.rateLimit`, `Policy.gas` or `Policy.approvals`, or two spend limits on
one token over the same period, or spend limits with different usage keys. Keep one of each, and give every spend
limit of a session the same `usageKey` or none.

## Next steps

- [Limit spending](./limit-spending.md)
- [Allow specific calls](./allow-specific-calls.md)
- [Create a grant](./create-a-grant.md)
- [Sessions and policies](./sessions-and-policies.md)
