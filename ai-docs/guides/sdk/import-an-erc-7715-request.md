# Import an ERC-7715 request

Turn an app's ERC-7715 wallet_requestExecutionPermissions request into a Namera session with Session.fromErc7715, add a gas limit and recipients, then grant it.

This guide reads an ERC-7715 permission request (`wallet_requestExecutionPermissions`) into a session, so an app that
speaks the standard can ask a Namera account for permissions.

`Session.fromErc7715` is `@stability experimental`, and ERC-7715 itself is a draft. Both can change.

## Prerequisites

- The owner's account: [Create an account](./create-an-account.md).
- The request, as the app sent it, in the EIP's shape or MetaMask's Advanced Permissions shape.

## Read the request

`Session.fromErc7715` takes the request and what the request doesn't say: a gas limit, which every session needs, and
the recipients of transfers.

```ts
// request.ts
import { Policy, Session } from "@namera-ai/sdk"
import { parseEther } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC on Base Sepolia

// As an app sends it, in MetaMask's Advanced Permissions shape.
const request = {
  chainId: 84532,
  signer: { type: "account", data: { address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8" } },
  expiry: Session.expiresIn({ days: 30 }),
  permission: {
    type: "erc20-token-periodic",
    isAdjustmentAllowed: true,
    data: {
      tokenAddress: USDC,
      periodAmount: 10_000000n,
      periodDuration: 86400,
      justification: "Pay subscriptions"
    }
  }
}

export const imported = Session.fromErc7715(request, {
  gas: Policy.gas({ maxCost: parseEther("0.01"), period: "day" }),
  recipients: ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"]
})

imported.chainId // => 84532
imported.justification // => "Pay subscriptions"
imported.isAdjustmentAllowed // => true
console.log(Session.describe(imported.session).join("\n"))
```

```txt
Signed by the session key 0x70997970C51812dc3A010C7d01b50e0d17dc79C8.
Valid from now until 2027-01-06T10:45:26.000Z.
May spend at most 10000000 (raw units of 0x036CbD53842c5426634e7929541eC2318f3dCF7e) per day (UTC), transfers and approvals counted.
May use at most 0.01 native of gas per day (UTC), sponsored operations included.
May transfer 0x036CbD53842c5426634e7929541eC2318f3dCF7e, where to is 0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65.
```

The app asked to spend 10 USDC a day. The session lets its session account transfer USDC to the listed recipient,
at most 10 USDC per day, and spend 0.01 ETH of gas a day.

The request's session account becomes the session key: `signer.data.address` in MetaMask's shape, `to` in the EIP's.
It signs as an ECDSA session key.

The result also carries `account`, the account the request names in `from`, when it names one. Check that it is the
owner's account before granting.

## How a request maps to policies

| ERC-7715 type            | Policies                                                                        |
| ------------------------ | ------------------------------------------------------------------------------- |
| `native-token-allowance` | `Policy.nativeTransfer` to `recipients`, `Policy.value` over the lifetime       |
| `native-token-periodic`  | `Policy.nativeTransfer` to `recipients`, `Policy.value` per `periodDuration`    |
| `erc20-token-allowance`  | `Policy.erc20Transfer` of `tokenAddress`, `Policy.spend` over the lifetime      |
| `erc20-token-periodic`   | `Policy.erc20Transfer` of `tokenAddress`, `Policy.spend` per `periodDuration`   |

- `allowanceAmount` or `periodAmount` becomes the limit's amount. Amounts may be bigints, numbers, or hex or decimal
  strings.
- `startTime` becomes `validAfter`, and the expiry becomes `validUntil`. The expiry is the `expiry` rule's
  `timestamp` in the EIP's shape, or the top-level `expiry` in MetaMask's.
- `periodDuration` becomes a period of that many seconds. Periods are aligned to multiples of their length since
  1970 (UTC), not to `startTime`. See [Limit spending](./limit-spending.md#how-periods-reset).
- The `gas` you pass is added to the session.

Native permissions need `recipients`: Namera sends native value to listed addresses only. ERC-20 permissions take them
too. Without them, the transfer policy has no condition on the recipient.

> **An ERC-20 request without recipients lets the app pay anyone**
>
> **Without `recipients`, the session can transfer the token to any address, up to the requested amount.**
> `Session.validate` warns with `UNRESTRICTED_ADDRESS_ARG`. Pass the recipients the app needs whenever you know them.

## Grant the session

The owner grants the session with `Grant.create`, on the chain the request names. When the request allows
adjustments, the owner may grant a tighter session instead, such as a shorter one.

```ts
// grant.ts
import { Grant, Session } from "@namera-ai/sdk"

import { account } from "./account.ts" // the owner's account on Base Sepolia, as in "Create an account"
import { imported } from "./request.ts"

const session = imported.isAdjustmentAllowed
  ? Session.from({
    signer: imported.session.signer,
    validAfter: imported.session.validAfter,
    validUntil: Session.expiresIn({ days: 7 }),
    policies: imported.session.policies
  })
  : imported.session

export const grant = await Grant.create({ account, session })
```

`Grant.create` validates the session and has the owner sign. Nothing is sent on chain. See
[Create a grant](./create-a-grant.md) and [Hand a grant to an agent](./hand-a-grant-to-an-agent.md).

The tightened session keeps the request's session key, so the app's session account can still act under it.

## Options

| Option       | Type                  | Meaning                                                                                 |
| ------------ | --------------------- | --------------------------------------------------------------------------------------- |
| `gas`        | `Policy.gas(...)`     | Required. The session's gas limit.                                                      |
| `recipients` | `` `0x${string}`[] `` | The addresses transfers may go to. Required for native permissions.                     |
| `usageKey`   | `` `0x${string}` ``   | Shares the spend or value limit with the account's other sessions under the same key.   |
| `sponsored`  | `boolean`             | Lets the session's operations use a paymaster. `false` by default.                      |
| `validUntil` | `number`              | The session's end, in seconds, used when the request has no expiry.                     |

See [`Session.fromErc7715`](../../reference/session.md#fromerc7715) for the request and result types.

## Troubleshooting

### `SessionError` with `UNSUPPORTED_PERMISSION`

The request's permission type has no Namera policy: streams, `token-approval-revocation` and any other type. Only the
four types in the mapping table are supported.

### `SessionError` with `INVALID_DATA` and "no expiry"

The request has no expiry, and Namera sessions always end. Pass `validUntil` in the options.

### `SessionError` with `INVALID_DATA` and "no recipient"

A native-token permission was read without `recipients`. Pass the addresses the app may send to.

### `SessionError` with `INVALID_DATA` for other fields

The request is malformed: a missing session account, a `chainId` that isn't a number or hex, or an amount, token or
period that can't be read. Check the request against the app's ERC-7715 call.

## Next steps

- [Create a grant](./create-a-grant.md)
- [Let an agent ask for access](./let-an-agent-ask-for-access.md)
- [Define a session](./define-a-session.md)
