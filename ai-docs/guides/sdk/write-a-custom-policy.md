# Write a custom policy

Add your own policy contract to a Namera session with Policy.custom for calls, limits or signatures, or check what each operation did with Policy.execution.

This guide adds a policy contract you wrote to a session: a validation policy with `Policy.custom`, or an execution
policy with `Policy.execution`.

`Policy` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- Your policy contract, deployed on every chain the grant covers.
- A session: [Define a session](./define-a-session.md).
- An account with Smart Sessions installed: [Install Smart Sessions](./install-smart-sessions.md). The SDK
  installs SessionHook with it, which runs execution policies.

## Choose a kind

| Builder                          | Runs                                   | Your contract implements                     |
| -------------------------------- | -------------------------------------- | -------------------------------------------- |
| `Policy.custom({ kind: "call" })`      | On each call to one target and function, in validation | `IActionPolicy`: `checkAction` |
| `Policy.custom({ kind: "limit" })`     | On each operation, in validation       | `IUserOpPolicy`: `checkUserOpPolicy`         |
| `Policy.custom({ kind: "signature" })` | On each ERC-1271 signature             | `I1271Policy`: `check1271SignedAction`, or `I1271TypedDataPolicy` |
| `Policy.execution`               | Before and after each operation's calls | `IExecutionPolicy`: `preCheck`, `postCheck` |

Validation policies run before the calls, under ERC-7562's rules: no clock, no oracles, no other accounts' state.
Execution policies run around the calls, so they can read balances and prices and check what the operation did.

## Add a validation policy

`Policy.custom` takes your contract's `address`, its `initData` for this session, and its `kind`. A call policy also
names the call it allows, by `to` and `selector`.

```ts
// custom.ts
import { Policy } from "@namera-ai/sdk"
import { encodeAbiParameters, toFunctionSelector } from "viem"

// Allows claim() on the vault, as the contract at `address` decides.
export const claim = Policy.custom({
  kind: "call",
  address: "0xAbfb22152B813a57D222010BDb9D761aCe7c4930",
  initData: encodeAbiParameters([{ type: "uint256" }], [3n]),
  to: "0xd6384bb287C7538ae0BFC918064259d026d16313",
  selector: toFunctionSelector("claim()")
})

// Checks every operation of the session.
export const hours = Policy.custom({
  kind: "limit",
  address: "0x70Ff3B6652684D28BA7625Aaa4F60cC57Fd18E5C",
  initData: encodeAbiParameters([{ type: "uint8" }, { type: "uint8" }], [9, 17])
})
```

`initData` is what your contract's `initializeWithMultiplexer` decodes. The owner's signature covers it, so the agent
can't change it.

A custom call policy is the only policy on its call. Another policy on the same target and function is refused with
`OVERLAPPING_CALLS`, so put every condition on that call in your contract.

Your contract needs, on chain:

- **Smart Sessions' `IPolicy`.** `supportsInterface` must report the kind's interface, or enabling the session
  reverts. `initializeWithMultiplexer(account, configId, initData)` stores the session's configuration.
- **One word of validation data.** `checkAction` and `checkUserOpPolicy` return ERC-4337 validation data, exactly 32
  bytes. Anything else counts as a violation.
- **ERC-7562's rules.** No `TIMESTAMP` or other banned opcodes, and only storage associated with the account. Key
  state by configuration id, then `msg.sender` (Smart Sessions), then the account.

The SDK can't evaluate your contract. `Grant.check`, and the check the agent's account runs before signing, leave
custom and execution policies to the chain.

## Add an execution policy

`Policy.execution` takes your contract's `address` and its `initData` for this session. SessionHook calls its
`preCheck` before the operation's calls and its `postCheck` after them.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { encodeAbiParameters, parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC on Base Sepolia
const maxLoss = "0x5827a67c026346827e3fD052CeB5Bf7743A3Ad16" // your IExecutionPolicy contract

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65" }),
    Policy.execution({
      address: maxLoss,
      initData: encodeAbiParameters([{ type: "address" }, { type: "uint256" }], [USDC, parseUnits("25", 6)])
    }),
    Policy.rateLimit({ count: 20, period: "hour" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Session.validate(session).ok // => true
```

Every operation of the session runs the policy around its calls. A revert in `preCheck` or `postCheck` rejects the
operation.

A session takes at most 8 execution policies. It also needs `Policy.rateLimit` and `Policy.gas`: an operation an
execution policy rejects is still included, and its gas is paid. Without them, `Session.validate` refuses the session
with `EXECUTION_WITHOUT_LIMITS`.

The session can't call SessionHook or its own execution policies: such a target is refused with `FORBIDDEN_TARGET`.

To write the contract, inherit `ExecutionPolicyBase` and follow
[Write an execution policy](https://namera.ai/docs/contracts/write-an-execution-policy). In short:

- Measure outcomes, such as balances before and after, rather than trusting decoded calldata.
- Value holdings with an oracle, never a pool price the same batch can move.
- Keep gas bounded: a policy that runs out of gas rejects every operation of its session.

> **Your contract decides what the agent may do**
>
> **A bug in a custom or execution policy can allow calls it should refuse.** Namera's reviews cover only Namera's
> own contracts. Test your policy against the session's real operations, and keep Namera's limits on the session as a
> backstop.

## Options

| Builder            | Option     | Meaning                                                            |
| ------------------ | ---------- | ------------------------------------------------------------------ |
| `Policy.custom`    | `kind`     | `"call"`, `"limit"` or `"signature"`.                              |
|                    | `address`  | Your policy contract.                                              |
|                    | `initData` | Its configuration for this session, as hex.                        |
|                    | `to`       | `kind: "call"` only: the contract the call goes to.                |
|                    | `selector` | `kind: "call"` only: the function's 4-byte selector.               |
| `Policy.execution` | `address`  | Your `IExecutionPolicy` contract.                                  |
|                    | `initData` | Its configuration for this session, as hex.                        |

See [`Policy.custom`](../../reference/policy.md#custom), [`Policy.execution`](../../reference/policy.md#execution)
and the [SessionHook contract](https://namera.ai/docs/contracts/session-hook).

## Troubleshooting

### Enabling the session reverts

Smart Sessions or SessionHook refused your contract: its `supportsInterface` doesn't report the kind's interface, or
`initializeWithMultiplexer` reverted on the `initData`. Check both against the session's `initData`.

### `EXECUTION_WITHOUT_LIMITS`

The session has an execution policy but no `Policy.rateLimit` or no `Policy.gas`. Add both.

### `TOO_MANY_EXECUTION_POLICIES`

The session lists more than 8 execution policies. Merge checks into fewer contracts.

### `DUPLICATE_POLICY`

One policy contract appears twice in one list of the session, where only its last configuration would be kept. Use
it once per call, or once for the session's limits.

### The operation's receipt shows `ExecutionPolicyViolation`

An execution policy reverted, so the operation was included but its calls were undone. The error carries the session's
permission id, the policy's address and its revert reason. Simulate the operation to see why.

## Next steps

- [Write an execution policy](https://namera.ai/docs/contracts/write-an-execution-policy)
- [Check calls before sending](./check-calls-before-sending.md)
- [Security checklist](./security-checklist.md)
