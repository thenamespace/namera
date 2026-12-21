# Limit spending

Cap how much of an ERC-20 token an AI agent's session can spend per day, week, month or in total with Namera's Policy.spend, enforced on chain.

This guide caps a session's token spending with `Policy.spend` and explains when each budget starts again.

`Policy` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- A session to add the limit to: [Define a session](./define-a-session.md).
- A call policy that lets the agent move the token, such as `Policy.erc20Transfer`:
  [Allow specific calls](./allow-specific-calls.md).

## Add a spend limit

`Policy.spend` takes the token, the most the session may spend, and the period the budget lasts.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC on Base Sepolia
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 30 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: merchant }),
    Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" }),
    Policy.spend({ token: USDC, amount: parseUnits("1000", 6), period: "lifetime" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Session.validate(session).ok // => true
```

The agent may spend 200 USDC per UTC day, and 1,000 USDC over the whole session. Every operation must fit both
budgets.

`amount` is in the token's smallest unit, so `parseUnits("200", 6)` is 200 USDC. A token may have one limit per
period, such as a daily budget and a lifetime one.

`Policy.spend` allows nothing by itself. `Policy.erc20Transfer` lets the agent transfer USDC to the merchant, and the
spend limits cap the total.

## Choose a period

| `period`       | Length                 | Resets                                                   |
| -------------- | ---------------------- | -------------------------------------------------------- |
| `"hour"`       | 3,600 seconds          | At the start of every UTC hour                           |
| `"day"`        | 86,400 seconds         | At 00:00 UTC                                             |
| `"week"`       | 604,800 seconds        | Every Thursday at 00:00 UTC                              |
| `"month"`      | 2,592,000 seconds      | Every 30 days, counted from the Unix epoch               |
| `"lifetime"`   | The whole session      | Never                                                    |
| `{ seconds }`  | `seconds`              | Every `seconds`, counted from the Unix epoch             |

Periods are aligned to the Unix epoch, not to the session's start. A week starts on Thursday because 1 January 1970
was a Thursday. A `"month"` is 30 days, not a calendar month.

`{ seconds }` takes a positive whole number up to 2^47 − 1. For example, `{ seconds: 4 * 3600 }` is a budget per
four-hour block.

## How periods reset

Each limit keeps one counter: what was spent in the current period. When an operation falls in a new period, the
counter starts again from zero.

The agent states the time it sends at, and the limit charges the period containing that time. The SDK's agent account
adds the time for you. The EntryPoint accepts the operation only within that period, so an operation still waiting at
the end of a period fails and must be sent again.

Budgets reset at fixed times. An agent can spend a full budget in the last minutes of one period and a full budget
again in the first minutes of the next. Size a daily budget so that twice it in a short time is acceptable, or add a
longer limit, such as a weekly or lifetime one, to bound the total.

A counter belongs to its session and period. Enabling the session again doesn't reset it. Changing a limit's amount
with [Renew, extend or update a grant](./renew-extend-or-update-a-grant.md) keeps the period's spending, and
changing its period starts a new counter.

## What counts

A spend limit counts every call of the operation to the token, across a batch.

- `transfer` and `transferFrom` count their amount.
- `approve` and `increaseAllowance` count their amount, and so does Permit2's `approve` of the token. An approval lets
  a spender pull the tokens later, where the policy can't see it.
- Any other function of the token fails the limit, such as `transferAndCall`. The policy can't tell what it moves.

The amount requested counts, so fee-on-transfer and rebasing tokens count what was asked, not what moved.

Budgets cap at 2^208 − 1. An unlimited approval (`maxUint256`) never fits one and is refused: approve a finite
amount. See [Allow token approvals](./allow-token-approvals.md).

A limit doesn't see tokens a contract pulls with an allowance given before the session. Revoke old allowances, or
check balances with an [execution policy](./write-a-custom-policy.md).

> **Signed permits are not counted**
>
> **A signed permit moves tokens without a call, so `Policy.spend` never counts it.** That covers ERC-2612 `permit`,
> Permit2 permits and EIP-3009 transfers. Let the session key sign a permit of a limited token only with
> `Policy.signTypedData` conditions that cap its spender and value. See
> [Control what it signs](./control-what-it-signs.md).

## Share a budget across sessions

A new session gets a fresh budget. With `usageKey`, the spending is shared by every session of the account configured
with the same key, per token and period.

```ts
// shared.ts
import { Policy } from "@namera-ai/sdk"
import { keccak256, parseUnits, toHex } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const usageKey = keccak256(toHex("checkout-agent"))

export const daily = Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day", usageKey })
```

A renewed, rotated or second agent under the same key doesn't get a fresh budget. Each session checks the shared
spending against its own `amount`, so the session with the largest budget sets the real limit.

`Grant.renew` refuses to renew a session whose limits have no usage key (`GrantError` `UsageNotShared`), unless you
pass `resetUsage: true` to accept fresh budgets.

`usageKey` is 32 bytes of hex, not zero, that the owner chooses. Only the owner sets a session's policies, so an agent
can't join a key. Spending is still counted per account: the same key on another account counts apart.

All spend limits of one session share one key or none. See [Limit how often](./limit-how-often.md) for how usage
keys work.

## Options

| Option     | Type                | Meaning                                                              |
| ---------- | ------------------- | -------------------------------------------------------------------- |
| `token`    | `` `0x${string}` `` | The ERC-20 token.                                                    |
| `amount`   | `bigint`            | The most the session may spend per period, in the token's units.    |
| `period`   | `Period`            | `"hour"`, `"day"`, `"week"`, `"month"`, `"lifetime"` or `{ seconds }`. |
| `usageKey` | `` `0x${string}` `` | Optional. 32 bytes, not zero, to share spending across sessions.     |

See [`Policy.spend`](../../reference/policy.md#spend) and the [SpendPolicy contract](https://namera.ai/docs/contracts/spend-policy).

## Troubleshooting

### `SpendLimitExceeded`

The operation would spend more of the token than the budget has left this period. The error's `remaining` says what
is left and `resetsAt` when the budget starts again, in seconds. Spend at most `remaining`, or wait.

### A call to the token fails the limit

The call isn't `transfer`, `transferFrom` or an approval, so the limit counts it as unlimited. Use one of those
functions, or remove the token's spend limit and cap it another way.

### `CONFLICTING_LIMITS`

`Session.validate` found two spend limits on one token over the same period, or spend limits with different usage
keys. Keep one limit per token and period, and one `usageKey` for all of them.

### `INVALID_PERIOD`

`Session.from` refuses a period that isn't one of the names or `{ seconds }` with a positive whole number.

## Next steps

- [Limit how often](./limit-how-often.md)
- [Allow token approvals](./allow-token-approvals.md)
- [Check calls before sending](./check-calls-before-sending.md)
