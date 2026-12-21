# Allow token approvals

Let an AI agent approve ERC-20 and Permit2 spenders with Namera's Policy.erc20Approve, and cap every approval's spender and amount with Policy.approvals.

This guide lets an agent approve a contract to spend the account's tokens, and caps who it may approve and for how
much.

`Policy` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- A session: [Define a session](./define-a-session.md).
- The address of each spender, such as a router the agent swaps through.

## Allow and cap approvals

`Policy.erc20Approve` allows `approve(spender, amount)` on one token. `Policy.approvals` limits every approval of the
listed tokens to the listed spenders, up to a cap.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC on Base Sepolia
const WETH = "0x4200000000000000000000000000000000000006"
const router = "0x94cC0AaC535CCDB3C01d6787D6413C739ae12bc4" // Uniswap SwapRouter02 on Base Sepolia

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Approve({ token: USDC, spender: router }),
    Policy.erc20Approve({ token: WETH, spender: router }),
    Policy.approvals({
      tokens: [USDC, WETH],
      spenders: [router],
      maxAmount: { [USDC]: parseUnits("100", 6), [WETH]: parseEther("0.05") }
    }),
    Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Session.validate(session).ok // => true
```

The agent may approve the router for at most 100 USDC or 0.05 WETH per approval. It may approve no other spender, and
its USDC approvals count toward the 200 USDC daily budget.

`maxAmount` is one cap for every token, or a cap per token for tokens with different decimals. With a per-token cap,
every listed token needs one.

`Session.validate` warns with `UNRESTRICTED_AMOUNT_ARG` for each `Policy.erc20Approve` without an `amount`. Here
`Policy.approvals` caps the amount, so the warning is expected.

## How Policy.approvals works

`Policy.approvals` allows nothing by itself. It limits the approvals other policies allow: `Policy.erc20Approve`,
`Policy.call` and `Policy.anyCall`.

- **It covers `approve` and Permit2.** It checks ERC-20 `approve` on a listed token, and Permit2's
  `approve(token, spender, amount, expiration)` for a listed token, when a policy allows that call.
- **Revoking is always allowed.** An approval of 0 passes, whoever the spender is.
- **`increaseAllowance` is refused.** Repeated calls would add up past the cap.
- **An approval sends no value.** An approval call that carries native value fails.

A session takes one `Policy.approvals`. List ERC-20 tokens only: an ERC-721's `approve(spender, tokenId)` has the same
selector, and token id 0 would read as a revocation.

`Policy.spend` counts every approval of its token, Permit2's included, since a spender can pull the tokens later.
Budgets cap at 2^208 − 1, so a spend limit refuses an unlimited approval (`maxUint256`).

> **An approval outlives the session**
>
> **A spender keeps its allowance after the session ends or the grant is revoked.** Approve only what the next call
> uses, revoke with an approval of 0 when the agent is done, and remember that Permit2 approvals keep their own
> expiration, which no policy limits.

## Without Policy.approvals

`Policy.erc20Approve` takes conditions on its own, `spender` and `amount`, in the forms of
[Check call arguments](./check-call-arguments.md).

```ts
// approve.ts
import { Policy } from "@namera-ai/sdk"
import { parseUnits } from "viem"

export const approveRouter = Policy.erc20Approve({
  token: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
  spender: "0x94cC0AaC535CCDB3C01d6787D6413C739ae12bc4",
  amount: { lte: parseUnits("100", 6) }
})
```

That caps approvals made through this one policy. Use `Policy.approvals` when several policies can approve, such as
`Policy.anyCall`, or to cover Permit2.

## Options

| Builder                | Option      | Meaning                                                           |
| ---------------------- | ----------- | ----------------------------------------------------------------- |
| `Policy.erc20Approve`  | `token`     | The ERC-20 token.                                                 |
|                        | `spender`   | Optional. A spender or a list.                                    |
|                        | `amount`    | Optional. A condition on the amount.                              |
| `Policy.approvals`     | `tokens`    | The ERC-20 tokens it governs.                                     |
|                        | `spenders`  | The spenders they may be approved to.                             |
|                        | `maxAmount` | One cap, or `{ [token]: cap }` with a cap for every listed token. |

See [`Policy.approvals`](../../reference/policy.md#approvals) and the
[ApprovalPolicy contract](https://namera.ai/docs/contracts/approval-policy).

## Troubleshooting

### `ArgumentRejected` with `policy: "approvals"`

The approval names a spender that isn't listed, or an amount over the cap. It also fails for an approval that sends
value, and for `increaseAllowance` on a listed token, even when another policy allows the call.

### `CallNotAllowed` for `approve`

`Policy.approvals` doesn't allow the call. Add `Policy.erc20Approve` for the token, or a policy for Permit2's
`approve`.

### `SpendLimitExceeded` on an approval

The token has a spend limit, and the approval's amount counts toward it. Approve a smaller amount, or wait for the
budget to reset.

### `INVALID_AMOUNT` for `maxAmount`

A per-token `maxAmount` is missing a listed token, or caps a token twice. Give each listed token exactly one cap.

## Next steps

- [Limit spending](./limit-spending.md)
- [Control what it signs](./control-what-it-signs.md)
- [Revoke a grant](./revoke-a-grant.md)
