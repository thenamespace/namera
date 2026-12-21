# Check compatibility

Check whether a smart account, an ERC-4337 bundler and a paymaster work together on a chain with Namera's Compat.check, and read the full Compat.matrix table.

This guide checks a combination of account, bundler and paymaster with `Compat.check`, and reads the whole table with
`Compat.matrix`.

Not every bundler works with every paymaster, and some refuse agents' operations. `Compat` holds what Namera's live
tests found on Base Sepolia and Sepolia, as rules with stable codes. The `Compat` module is experimental, so its API
can change in a minor release.

## Prerequisites

- The bundler and paymaster you plan to use. See [Choose a bundler](./choose-a-bundler.md) and
  [Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md).

## Check a combination

`Compat.check` takes the bundler, the paymaster and the chain, as helper results or vendor names. It does no I/O.

```ts
// check.ts
import { Compat } from "@namera-ai/sdk"
import { baseSepolia } from "viem/chains"

const result = Compat.check({ bundler: "candide", paymaster: "pimlico", chainId: baseSepolia.id })

result.ok // => false
result.problems
// => [{ code: "PAYMASTER_BUNDLER_BOUND", message: "Pimlico only works through Pimlico or ZeroDev's bundler, not Candide's" }]
result.warnings // => []
```

`problems` lists every reason the combination will fail, at once. `ok` is `true` when there are none.

`warnings` are worth knowing but don't fail the combination. Etherspot's slow inclusion is one:

```ts
// check.ts
import { Compat } from "@namera-ai/sdk"
import { baseSepolia } from "viem/chains"

Compat.check({ bundler: "etherspot", paymaster: "circle", chainId: baseSepolia.id }).warnings
// => [{ code: "SLOW_INCLUSION", message: "Etherspot includes operations in about 95 s (132 s at worst): raise waitForUserOperationReceipt's timeout" }]
```

A bundler's own sponsorship goes in `paymaster` as `"alchemy-bso"` or `"ultra-relay"`.

## Check the agent's account

Pass the agent's account from `Grant.toAccount`. It carries its grant, so the rules about sessions apply too.

```ts
// check-agent.ts
import { Bundler, Compat, Paymaster } from "@namera-ai/sdk"
import { baseSepolia } from "viem/chains"

import { agent } from "./agent.ts"

const result = Compat.check({
  account: agent,
  bundler: Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string }),
  paymaster: Paymaster.circle({ token: "USDC" }),
  chainId: baseSepolia.id
})

result.problems.map((problem) => problem.code)
// => ["SESSION_NOT_SPONSORED", "SESSION_PERMIT_REQUIRED"]
```

The result shown is for a grant whose session was made without `sponsored: true` and without a policy for Circle's
USDC permit. Both problems are fixed by a new grant from the owner.

Before the grant exists, describe the account instead: `{ session }` for an agent's session, and `{ eip7702: true }`
for an EIP-7702 account that isn't delegated yet.

## You don't have to call it yourself

The `Bundler.*` helpers run `Compat.check` in their fee hook, which viem runs when it prepares each operation. A
combination with problems fails with `CompatError` before anything is signed, and `reason.problems` holds the same
list.

Call `Compat.check` directly to show the problem earlier: in a settings screen, at startup, or before the owner signs.

## What it checks

| Code                          | Rule                                                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `PAYMASTER_BUNDLER_BOUND`     | Pimlico's and ZeroDev's sponsorship and Pimlico's ERC-20 paymaster work only through Pimlico's or ZeroDev's bundler. Alchemy's Gas Manager refuses Candide's bundler on Base Sepolia. |
| `PAYMASTER_AGENT_UNSUPPORTED` | Etherspot's Arka sponsors the owner's operations, not agents'.                                                 |
| `SPONSORSHIP_BUNDLER_BOUND`   | Alchemy's bundler sponsorship works only through Alchemy, UltraRelay only through ZeroDev, and neither with a paymaster. |
| `EIP7702_UNSUPPORTED`         | Etherspot's EntryPoint 0.7 endpoint rejects EIP-7702 authorizations.                                           |
| `SLOW_INCLUSION` (warning)    | Etherspot includes operations in about 95 seconds.                                                             |
| `SESSION_PERMIT_REQUIRED`     | Circle's paymaster for an agent needs a session that allows its USDC permit.                                   |
| `SESSION_NOT_SPONSORED`       | A paymaster for an agent needs a session made with `sponsored: true`.                                          |
| `NOT_ON_CHAIN`                | The bundler, the paymaster or Namera's session contracts are not on the chain.                                 |

`NOT_ON_CHAIN` for the session contracts applies only when the check has an agent's account or session. See
[Supported chains](./supported-chains.md).

A `Bundler.from` bundler is `custom`: Namera can't tell which bundler it is, so the rules that depend on the bundler
become warnings.

## Read the whole table

`Compat.matrix()` returns the data behind the rules, for docs and UIs. Each entry names its source and the date it was
last seen true.

```ts
// matrix.ts
import { Compat } from "@namera-ai/sdk"

const matrix = Compat.matrix()

matrix.version // => "2026-11-30"
matrix.paymasters.find((entry) => entry.vendor === "circle")?.bundlers // => "any"
matrix.bundlers.find((entry) => entry.vendor === "etherspot")?.eip7702 // => false
```

`version` is the date of the newest evidence. Per bundler, the table has its fee method, chains, EIP-7702 support and
inclusion time. Per paymaster, it has the bundlers and chains it works with.

See the [`Compat` reference](../../reference/compat.md) for the full types.

## Troubleshooting

### `CompatError` when you send

A bundler helper refused the combination before signing. Change the bundler or the paymaster as each problem in
`reason.problems` says.

### You need to send anyway

Pass `strict: false` to the bundler helper. The operation is then sent, and fails wherever the rule says it fails.

## Next steps

- [Choose a bundler](./choose-a-bundler.md)
- [Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md)
- [Supported chains](./supported-chains.md)
