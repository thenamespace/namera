# Send native value

Let an AI agent send ETH to listed addresses with Namera's Policy.nativeTransfer, and cap the native value its session sends per period with Policy.value.

This guide lets an agent send native currency, such as ETH on Base Sepolia, and caps how much it sends.

`Policy` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- A session: [Define a session](./define-a-session.md).

## Allow transfers and cap them

`Policy.nativeTransfer` allows sending native currency, without calldata, to the listed addresses. `Policy.value`
caps the native currency the session sends per period, across all calls.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther } from "viem"

const payees = ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc"] as const

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.nativeTransfer({ to: payees, value: { lte: parseEther("0.01") } }),
    Policy.value({ amount: parseEther("0.05"), period: "week" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

console.log(Session.describe(session).slice(2).join("\n"))
```

```txt
May send at most 0.05 native per week.
May use at most 0.01 native of gas per day (UTC), sponsored operations included.
May send native currency to 0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65, 0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc, where value is at most 0.01 native.
```

The agent may send at most 0.01 ETH per transfer to either payee, and at most 0.05 ETH per week in total.

`to` is required: Namera sends native value to listed addresses only. `value` is a condition on each transfer, in
wei, in the forms of [Check call arguments](./check-call-arguments.md).

A plain transfer has empty calldata. A call with calldata to a payee needs its own policy, such as `Policy.function`.

## How Policy.value counts

`Policy.value` adds up the value of every call in the operation, contract calls included, and charges it to the
period. Its `period` takes the same values as every limit: see
[Limit spending](./limit-spending.md#choose-a-period).

It counts the value calls send, not gas. Fees are capped by [`Policy.gas`](./cap-gas.md).

A session takes one `Policy.value`. With `usageKey`, the amount sent is shared by every session of the account
configured with the same key and period. See [Limit how often](./limit-how-often.md#share-the-count-across-sessions).

> **A call without a value condition can carry any value**
>
> **A call policy with no `value` condition lets the agent attach any amount of native currency to the call.** That
> applies to `Policy.function`, `Policy.call`, `Policy.nativeTransfer` and `Policy.anyCall`. Add a `value` condition, such
> as `value: 0n` on a `payable` function, and add `Policy.value` to cap the total.

## Options

| Builder                  | Option     | Meaning                                                                |
| ------------------------ | ---------- | ---------------------------------------------------------------------- |
| `Policy.nativeTransfer`  | `to`       | An address or a list: the only recipients.                             |
|                          | `value`    | Optional. A condition on each transfer's value, in wei.                |
| `Policy.value`           | `amount`   | The most the session may send per period, in wei.                      |
|                          | `period`   | `"hour"`, `"day"`, `"week"`, `"month"`, `"lifetime"` or `{ seconds }`. |
|                          | `usageKey` | Optional. 32 bytes, not zero, to share the amount across sessions.     |

See [`Policy.nativeTransfer`](../../reference/policy.md#nativetransfer), [`Policy.value`](../../reference/policy.md#value)
and the [ValuePolicy contract](https://namera.ai/docs/contracts/value-policy).

## Troubleshooting

### `ValueLimitExceeded`

The operation would send more native currency than the budget has left this period. The error gives `attempted`,
`remaining` and `resetsAt`, in seconds. Send at most `remaining`, or wait.

### `CallNotAllowed` for a transfer

The recipient isn't in `to`, or the call has calldata. A plain transfer to a listed address needs empty calldata.

### `ArgumentRejected` for a transfer

The transfer's value breaks its `value` condition. Send an amount the condition allows.

### `INVALID_ADDRESS` for `to`

`Session.from` refuses an empty `to` or a value that isn't an address. List at least one recipient.

## Next steps

- [Cap gas](./cap-gas.md)
- [Allow specific calls](./allow-specific-calls.md)
- [Limit spending](./limit-spending.md)
