# Limit how often

Cap how many operations an AI agent's session may send per hour, day or other period with Namera's Policy.rateLimit, and share the count with a usage key.

This guide caps how many operations an agent may send per period with `Policy.rateLimit`.

`Policy` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- A session: [Define a session](./define-a-session.md).

## Add a rate limit

`Policy.rateLimit` takes how many operations the session may send, and the period the count lasts.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther } from "viem"

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.nativeTransfer({ to: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", value: { lte: parseEther("0.001") } }),
    Policy.rateLimit({ count: 20, period: "hour" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Session.describe(session)[2] // => "May send at most 20 operations per hour."
```

The agent may send 20 operations in each UTC hour. The 21st in the same hour fails with `RateLimited`.

`count` is a positive whole number. `period` takes the same values as every limit: `"hour"`, `"day"`, `"week"`,
`"month"`, `"lifetime"` or `{ seconds }`. See [Limit spending](./limit-spending.md#choose-a-period) for
how periods align and reset.

A session takes one `Policy.rateLimit`. A second one is refused with `CONFLICTING_LIMITS`.

## What counts

The limit counts operations, not calls. A batch of five calls in one operation counts once.

An operation counts when it is validated, before its calls run. An operation whose calls revert is still included
and paid for, so it still counts. That is what bounds how much failing operations can cost.

A rate limit is also required next to every [execution policy](./write-a-custom-policy.md): an operation an
execution policy rejects is still included, and its gas is paid.

## Share the count across sessions

A new session counts from zero. With `usageKey`, the count is shared by every session of the account configured with
the same key and period.

```ts
// shared.ts
import { Policy } from "@namera-ai/sdk"
import { keccak256, toHex } from "viem"

const usageKey = keccak256(toHex("checkout-agent"))

export const hourly = Policy.rateLimit({ count: 20, period: "hour", usageKey })
```

A renewed agent, with a new session and session key but the same policies, keeps the hour's count instead of
starting over. `Grant.renew` refuses to renew a limit without a key (`UsageNotShared`) unless you pass
`resetUsage: true`.

How usage keys work:

- A key is 32 bytes of hex, not zero, that the owner chooses, such as `keccak256` of the agent's name.
- Each session checks the shared count against its own `count`, so the session with the largest `count` sets the
  real limit.
- Only the owner sets a session's policies, so an agent can't join a key.
- The count is per account. The same key on another account counts apart.
- A failed operation under a key counts for every session sharing it.

`Policy.spend`, `Policy.value` and `Policy.gas` take `usageKey` too, and share their usage the same way.

## Options

| Option     | Type                | Meaning                                                                |
| ---------- | ------------------- | ---------------------------------------------------------------------- |
| `count`    | `number`            | The most operations per period, a positive whole number.               |
| `period`   | `Period`            | `"hour"`, `"day"`, `"week"`, `"month"`, `"lifetime"` or `{ seconds }`. |
| `usageKey` | `` `0x${string}` `` | Optional. 32 bytes, not zero, to share the count across sessions.      |

See [`Policy.rateLimit`](../../reference/policy.md#ratelimit) and the
[RateLimitPolicy contract](https://namera.ai/docs/contracts/rate-limit-policy).

## Troubleshooting

### `RateLimited`

The session has sent as many operations as its limit allows this period. `resetsAt` says when the count starts again,
in seconds. Wait, or put several calls in one operation.

### `INVALID_AMOUNT`

`Session.from` refuses a `count` that is zero, negative or not a whole number.

### `INVALID_DATA` for `usageKey`

The key isn't 32 bytes of hex, or it is zero. Use `keccak256` of a name you choose.

## Next steps

- [Cap gas](./cap-gas.md)
- [Limit spending](./limit-spending.md)
- [Renew, extend or update a grant](./renew-extend-or-update-a-grant.md)
