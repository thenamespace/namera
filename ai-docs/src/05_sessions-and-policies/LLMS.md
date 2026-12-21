# Sessions and policies

A session denies everything by default. Each policy either allows something (a call, a signature) or limits it (spend,
value, rate, gas). Every call must be allowed by a call policy and fit within every limit. Run `Session.validate`
on every session you build, and fix its problems before signing.

## Guides

- [Define a session](../../guides/sdk/define-a-session.md) Define what an AI agent's session key may do with Namera's Session.from: a time window and policies, checked by Session.validate, read by Session.describe.
- [Limit spending](../../guides/sdk/limit-spending.md) Cap how much of an ERC-20 token an AI agent's session can spend per day, week, month or in total with Namera's Policy.spend, enforced on chain.
- [Allow specific calls](../../guides/sdk/allow-specific-calls.md) Allow an AI agent's Namera session to call only chosen contract functions with Policy.function, Policy.erc20Transfer or Policy.call, deny by default.
- [Check call arguments](../../guides/sdk/check-call-arguments.md) Restrict an AI agent's allowed calls by their arguments and value with Namera policy conditions, such as fixed recipients and capped amounts, checked on chain.
- [Limit how often](../../guides/sdk/limit-how-often.md) Cap how many operations an AI agent's session may send per hour, day or other period with Namera's Policy.rateLimit, and share the count with a usage key.
- [Cap gas](../../guides/sdk/cap-gas.md) Cap what an AI agent's operations may cost in gas per period with Namera's Policy.gas, the limit every session needs, counted at each operation's worst case.
- [Control what it signs](../../guides/sdk/control-what-it-signs.md) Let an AI agent's session key sign one kind of EIP-712 typed data, such as a USDC permit, with conditions on its fields using Namera's Policy.signTypedData.
- [Allow token approvals](../../guides/sdk/allow-token-approvals.md) Let an AI agent approve ERC-20 and Permit2 spenders with Namera's Policy.erc20Approve, and cap every approval's spender and amount with Policy.approvals.
- [Send native value](../../guides/sdk/send-native-value.md) Let an AI agent send ETH to listed addresses with Namera's Policy.nativeTransfer, and cap the native value its session sends per period with Policy.value.
- [Write a custom policy](../../guides/sdk/write-a-custom-policy.md) Add your own policy contract to a Namera session with Policy.custom for calls, limits or signatures, or check what each operation did with Policy.execution.
- [Import an ERC-7715 request](../../guides/sdk/import-an-erc-7715-request.md) Turn an app's ERC-7715 wallet_requestExecutionPermissions request into a Namera session with Session.fromErc7715, add a gas limit and recipients, then grant it.

## Reviewing a session before the owner signs

`Session.validate` returns problems (the session can't be granted) and warnings (it can, but something looks risky,
such as an unconditioned recipient). `Session.describe` turns the session into sentences for the owner to read.

```ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { type Address, parseEther, parseUnits } from "viem"

export const review = (options: { readonly agent: Address; readonly usdc: Address }) => {
  const session = Session.from({
    signer: SessionKey.ecdsa(options.agent),
    validUntil: Session.expiresIn({ hours: 12 }),
    policies: [
      // No `to` list: the agent could pay anyone, which `validate` warns about.
      Policy.erc20Transfer({ token: options.usdc, amount: { lte: parseUnits("5", 6) } }),
      Policy.gas({ maxCost: parseEther("0.005"), period: "lifetime" })
    ]
  })

  const { problems, warnings } = Session.validate(session)
  const lines = Session.describe(session, { tokens: { [options.usdc]: { symbol: "USDC", decimals: 6 } } })
  return { problems, warnings: warnings.map((warning) => warning.code), lines }
}

if (import.meta.main) {
  const { lines, warnings } = review({
    agent: process.env["AGENT_ADDRESS"] as Address,
    usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
  })
  console.log(warnings, lines)
}
```
