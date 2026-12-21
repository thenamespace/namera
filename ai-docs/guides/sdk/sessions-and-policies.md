# Sessions and policies

How Namera sessions work: a session key, a time window and policies that are deny by default, the kinds of call, limit and signing policy, and how they combine.

A **session** is a session key, a time window and a list of **policies**. Each policy is one rule the account
enforces on chain: which calls the agent may make, how much it may spend, how often, and what it may sign.

```mermaid
flowchart LR
  Op(["Operation"]) --> W["Inside the window"]
  W --> C["Each call allowed,<br/>conditions pass"]
  C --> L["Limits have room:<br/>spend, value, rate, gas"]
  L --> E["Calls run, execution<br/>policies around them"]
  W -. no .-> X(["Refused"])
  C -. no .-> X
  L -. no .-> X
  E -. fails .-> R(["Reverted"])
```

## A session is a plain value

`Session.from` builds a session from its session key, window and policies. It does no I/O: it checks the shape, sorts and
deduplicates the policies, and adds a random salt. The SDK compiles the session to Namera's policy contracts when the
owner signs a grant.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({
      token: USDC,
      to: ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"],
      amount: { lte: parseUnits("25", 6) }
    }),
    Policy.spend({ token: USDC, amount: parseUnits("100", 6), period: "day" }),
    Policy.rateLimit({ count: 20, period: "hour" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

console.log(Session.validate(session))
```

```text
{ ok: true, problems: [], warnings: [] }
```

`Session.from` throws `SessionError` (`InvalidSession`) for a malformed session, listing every problem. A
well-formed session can still be unsafe: `Session.validate` reports `problems` and `warnings` with stable codes, and
`Grant.create` refuses a session with problems. See [Define a session](./define-a-session.md).

## Deny by default

A session is deny by default: the agent may make only the calls a call policy allows. A session that allows no
calls and no signatures is refused (`NO_CALL_POLICY`). A call to a contract or function no policy names fails, both in the SDK's check and on
chain.

## Kinds of policy

| Kind      | Builders                                                                         | Guides |
| --------- | -------------------------------------------------------------------------------- | ------ |
| Calls     | `function`, `erc20Transfer`, `erc20Approve`, `nativeTransfer`, `call`, `anyCall` | [Allow specific calls](./allow-specific-calls.md), [Check call arguments](./check-call-arguments.md), [Send native value](./send-native-value.md) |
| Limits    | `spend`, `value`, `rateLimit`, `gas`, `approvals`                                | [Limit spending](./limit-spending.md), [Limit how often](./limit-how-often.md), [Cap gas](./cap-gas.md), [Allow token approvals](./allow-token-approvals.md) |
| Signing   | `signTypedData`                                                                  | [Control what it signs](./control-what-it-signs.md) |
| Execution | `execution`                                                                      | [Write a custom policy](./write-a-custom-policy.md) |
| Other     | `custom`, any contract that implements Smart Sessions' `IPolicy`                 | [Write a custom policy](./write-a-custom-policy.md) |

- **Call policies** say what the agent may call: one function of one contract, an ERC-20 transfer or approval, a
  native transfer, or any function by selector. Each can carry conditions on arguments and on the value sent.
- **Limit policies** say how much and how often, per period: tokens spent, native currency sent, operations sent,
  gas used, and approvals given.
- **Signing policies** say which EIP-712 typed data the agent may sign for which contract, with conditions on its
  fields. Personal messages can't be allowed: Smart Sessions verifies typed data only.
- **Execution policies** are contracts that run around each operation's calls, through SessionHook, so they can check
  what the operation did.

An app that speaks ERC-7715 can ask for a session in its own format. See
[Import an ERC-7715 request](./import-an-erc-7715-request.md).

## Conditions

Conditions are plain values: `x` (equal), `[a, b]` (one of), `{ lte }`, `{ lt }`, `{ gte }`, `{ gt }` or
`{ between: [low, high] }`. Bounds compare unsigned integers only. `Policy.function` infers its `args` from a `const`
ABI, and conditions apply to static arguments and the fields of static structs.

## How policies combine

- **Every policy must pass.** A call must be allowed, and every limit must still have room. One failing policy
  refuses the whole operation.
- **Limits apply to everything they are about.** `Policy.spend({ token })` counts every transfer and approval of that
  token in the session, whichever call policy allowed it.
- **One policy per call.** Two call policies for the same contract and function are refused (`OVERLAPPING_CALLS`).
- **One limit of each kind.** A session takes one `Policy.value`, `Policy.rateLimit`, `Policy.gas` and `Policy.approvals`. A
  token may have one `Policy.spend` per period, such as a daily budget and a lifetime one (`CONFLICTING_LIMITS`).
- **Every session needs `Policy.gas`.** The agent sets each operation's fees, and without a paymaster the account pays
  them (`GAS_LIMIT_REQUIRED`).
- **Execution policies need limits.** A session with `Policy.execution` also needs `Policy.rateLimit` and `Policy.gas`
  (`EXECUTION_WITHOUT_LIMITS`).

Limits count per session unless they share a `usageKey`. Sessions of the same account with the same key and period
draw on one counter, so a renewed or second agent doesn't start a fresh budget. Each session still checks the shared
counter against its own budget.

> **A call policy without conditions allows any amount**
>
>   **`Policy.anyCall` and an unconditioned transfer let the agent move everything the account holds.** Put
>   conditions on recipients and amounts, and add a `Policy.spend` limit for every token the agent can reach.

## Periods

A limit's `period` is `"hour"`, `"day"`, `"week"`, `"month"` (30 days), `"lifetime"` or `{ seconds }`. Periods are
aligned to the Unix epoch, not to when the session starts: a daily budget resets at midnight UTC.

## The time window: validAfter and validUntil

A session is valid from `validAfter` to `validUntil`, both in seconds since the Unix epoch.

- `validUntil` is required. `Session.expiresIn({ days: 7 })` and `Session.now() + 3600` compute one.
- `validAfter` defaults to 0, so the session is valid at once.
- A session without an end needs `validUntil: "never"` and `unsafe: true`. `Session.validate` warns about it
  (`NO_EXPIRY`), and about any session longer than 90 days (`LONG_SESSION`).

The window is enforced on chain. Smart Sessions returns it to the EntryPoint as the operation's validation data, so
the EntryPoint refuses an operation outside it. The owner can move the window later with `Grant.extend`, without a new
grant. See [Renew, extend or update a grant](./renew-extend-or-update-a-grant.md).

## Paymasters

A session made without `sponsored: true` refuses every operation that names a paymaster. The flag is part of the
session, so changing it takes a new grant. See [Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md).

## Next steps

- [Define a session](./define-a-session.md): build and check a session for your agent.
- [Limit spending](./limit-spending.md): budgets per token and period.
- [Grants](./grants.md): how the owner signs a session.
- [Policy reference](../../reference/policy.md): every builder and its options.
