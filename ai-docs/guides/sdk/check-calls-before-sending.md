# Check calls before sending

Check whether a Namera grant's session would allow calls with Grant.check, without the session key, and read each refusal by tag, such as SpendLimitExceeded.

This guide checks calls against a grant with `Grant.check` and reads each refusal by its tag.

`Grant.check` needs no key. It runs the check the agent's account runs before signing, and simulates the calls when
the account is deployed. Use it to plan an agent's next step, or to show the owner what a call would do.

## Prerequisites

- A grant. See [Create a grant](./create-a-grant.md).
- A client on a chain the grant covers.

## Check the calls

Pass the grant and the calls. A call is `{ to, value?, data? }`, with encoded call data.

```ts
// check.ts
import { Grant } from "@namera-ai/sdk"
import { createPublicClient, encodeFunctionData, erc20Abi, http, parseUnits } from "viem"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const grant = Grant.parse(process.env.GRANT_TOKEN)

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254"
const transfer = (amount: string) => ({
  to: USDC,
  data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits(amount, 6)] })
}) as const

const allowed = await Grant.check(client, { grant, calls: [transfer("25")] })
// => { ok: true, violations: [], simulation: { reverted: false } }

const refused = await Grant.check(client, { grant, calls: [transfer("75")] })
refused.ok // => false
refused.violations.map((violation) => violation._tag) // => ["ArgumentRejected"]
```

The limits' usage is read from the chain, so a budget the agent already spent today counts.

`simulation` is `undefined` when the account isn't deployed yet: there is nothing to simulate against.

## The result

| Field        | Type                                       | Meaning                                                         |
| ------------ | ------------------------------------------ | --------------------------------------------------------------- |
| `ok`         | `boolean`                                  | No policy would refuse the calls, and the simulation didn't revert |
| `violations` | `PolicyViolationReason[]`                  | Every reason a policy would refuse, empty when none would       |
| `simulation` | `{ reverted: boolean }` or `undefined`     | How the calls ran from the EntryPoint, `undefined` when not simulated |

Each violation is the same reason a `PolicyViolationError` carries when the agent's account refuses an operation.
Each has a `message` and a `hint` that says what to do.

`ok` is `false` when the simulation reverted, even with no violations. A call can pass every policy and still revert,
for example a transfer larger than the account's balance.

## Refusals by tag

| Tag                   | Fields                                         | Cause                                                                      |
| --------------------- | ---------------------------------------------- | -------------------------------------------------------------------------- |
| `CallNotAllowed`      | `call`, `to`, `selector`                       | No policy allows the call's target and function                            |
| `ArgumentRejected`    | `call`, `to`, `selector`, `policy`             | A condition on the arguments or value (`"arguments"`) or `Policy.approvals` (`"approvals"`) rejects it |
| `SpendLimitExceeded`  | `token`, `attempted`, `remaining`, `resetsAt?` | The calls spend more of a token than the budget has left                    |
| `ValueLimitExceeded`  | `attempted`, `remaining`, `resetsAt?`          | The calls send more native currency than the budget has left                |
| `RateLimited`         | `remaining`, `resetsAt?`                       | The session has sent as many operations as its rate limit allows           |
| `GasLimitExceeded`    | `attempted`, `remaining`, `resetsAt?`          | The operation's worst-case gas cost passes the gas budget                   |
| `SignatureNotAllowed` | `detail`                                       | No signing policy allows the signature                                     |
| `PaymasterNotAllowed` |                                                | The operation uses a paymaster, and the session isn't sponsored            |
| `SessionExpired`      | `validUntil`                                   | The session's window has ended                                             |
| `SessionNotYetValid`  | `validAfter`                                   | The session's window hasn't started                                        |
| `SessionNotEnabled`   |                                                | The session isn't enabled, which signatures need                           |
| `SessionRevoked`      |                                                | The session was removed, or its enable signature was used up or revoked     |

`call` is the index of the call in the batch. `resetsAt` is when the budget resets, in seconds.

`Grant.check` reports call and limit refusals, and the session's state. `SignatureNotAllowed`,
`PaymasterNotAllowed` and `GasLimitExceeded` come from the agent's account, which knows the signature, the
paymaster and the gas.

## Act on a refusal

Switch on the tag to decide the agent's next step.

```ts
// next-step.ts
import { Grant } from "@namera-ai/sdk"
import { createPublicClient, encodeFunctionData, erc20Abi, http, parseUnits } from "viem"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const grant = Grant.parse(process.env.GRANT_TOKEN)

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254"
const calls = [{
  to: USDC,
  data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("40", 6)] })
}] as const

const { violations } = await Grant.check(client, { grant, calls })

for (const violation of violations) {
  switch (violation._tag) {
    case "SpendLimitExceeded":
    case "RateLimited":
      console.log(`Wait until ${new Date((violation.resetsAt ?? 0) * 1000).toISOString()}`)
      break
    case "SessionExpired":
    case "SessionRevoked":
      console.log("Ask the owner for a new grant")
      break
    default:
      console.log(violation.hint)
  }
}
```

A refusal by a budget or a rate limit passes when the period resets. A refusal by the session's window or a revoked
session needs a new grant from the owner.

## Limits of the check

- A gas budget isn't charged: the operation's gas limits aren't known until it is prepared.
- Custom and execution policies are left to the chain.
- The check is advisory. The contracts decide when the operation runs, and the chain can change between the check
  and the operation.

## Troubleshooting

### `GrantError` (`ChainNotCovered`)

The client's chain isn't one of the grant's chains. Use a client on a chain the grant covers.

### `ChainError`

The chain couldn't be read. Check the client's RPC URL, then retry.

## Next steps

- [Act as the agent](./act-as-the-agent.md) Send the calls once they pass.
- [Track a grant](./track-a-grant.md) Read what each budget has left.
- [PolicyViolationError reference](../../reference/policy-violation-error.md) Every reason and its fields.
