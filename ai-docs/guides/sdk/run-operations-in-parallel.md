# Run operations in parallel

Send an AI agent's ERC-4337 operations in parallel on separate nonce lanes with Grant.toAccount's lane option, and find an operation's lane with Grant.laneOf.

This guide sends an agent's operations in parallel, one nonce lane each.

An account's operations are ordered by nonce, so one sequence sends one operation at a time. A **lane** is its own
nonce sequence: operations on different lanes don't wait for each other.

## Prerequisites

- The agent's account. See [Act as the agent](./act-as-the-agent.md).

## Enable the session on one lane

Send the first operation, which enables the session, on one lane. Wait for it before using other lanes.

```ts
// enable.ts
import { erc20Abi, parseUnits } from "viem"

import { bundler } from "./agent.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254"

const hash = await bundler.sendUserOperation({
  calls: [{ to: USDC, abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("1", 6)] }]
})
await bundler.waitForUserOperationReceipt({ hash })
```

The agent's account from [Act as the agent](./act-as-the-agent.md) uses lane 0, the default.

## Send on several lanes

Build one agent account per lane with `lane`, and one bundler client each.

```ts
// parallel.ts
import { Bundler, Grant } from "@namera-ai/sdk"
import { erc20Abi, type Hex, parseUnits } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"

import { client, grant } from "./agent.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x1832a62D6E9d010Ac75f0535C37dc91dD1c23254"
const sessionKey = privateKeyToAccount(process.env.AGENT_KEY as Hex)

const bundlers = await Promise.all(
  [1, 2, 3].map(async (lane) =>
    createBundlerClient({
      account: await Grant.toAccount(client, { grant, signer: sessionKey, lane }),
      client,
      ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
    })
  )
)

const receipts = await Promise.all(
  bundlers.map(async (bundler) => {
    const hash = await bundler.sendUserOperation({
      calls: [{ to: USDC, abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("2", 6)] }]
    })
    return bundler.waitForUserOperationReceipt({ hash })
  })
)

receipts.map((receipt) => receipt.success) // => [true, true, true]
```

Each account reads its next nonce from its own lane, so the three operations go out at once. They share the
session's budgets and rate limit.

Within one lane, send one operation at a time. Two operations sent on the same lane before the first is included
take the same nonce, which the bundler refuses or treats as a replacement.

A lane is a whole number from 0 to 65,535 (`Grant.lanes` is 65,536). Any other value is refused with `AccountError`.

## Tell which lane an operation used

`Grant.laneOf` reads the lane from an operation's nonce key, the nonce shifted right by 64 bits.

```ts
// lane-of.ts
import { Grant } from "@namera-ai/sdk"

const nonce = 0x132651a86c9da0c494f6de9f0a681c5f083f999f400020000000000000005n

Grant.laneOf(nonce >> 64n) // => 2
Grant.laneOf(0n) // => undefined
```

The result is `undefined` for a key that doesn't route through Namera's Smart Sessions, such as an owner's operation.

`Grant.getUsage` returns each operation's `lane` too. See [Track a grant](./track-a-grant.md).

## Read a lane's nonce key

`Grant.laneNonceKey` returns the EntryPoint nonce key an agent's operations use on a lane.

```ts
// lane-key.ts
import { Grant } from "@namera-ai/sdk"

const smartSession = "0x32651a86C9da0C494f6DE9F0A681c5f083f999f4"

Grant.laneNonceKey(7, { smartSession })?.toString(16) // => "132651a86c9da0c494f6de9f0a681c5f083f999f40007"
Grant.laneNonceKey(Grant.lanes) // => undefined
```

The key is Kernel's key for Smart Sessions as the validator, with the lane in its last 2 bytes. An operation's nonce
is `key << 64n | sequence`, so the EntryPoint's `getNonce(account, key)` returns the lane's next nonce.

`smartSession` defaults to Namera's Smart Sessions deployment. Pass a grant's `chains[i].contracts.smartSession` to
name another one.

## Troubleshooting

### The bundler refuses an operation as a replacement

Two operations on one lane took the same nonce. Wait for each operation's receipt before sending the next on that
lane, or give each worker its own lane.

## Next steps

- [Track a grant](./track-a-grant.md) See each operation's lane in the grant's history.
- [Limit how often](./limit-how-often.md) Cap operations across every lane.
- [Grant reference](../../reference/grant.md) `Grant.lanes`, `Grant.laneNonceKey`, `Grant.laneOf` and their `Grant.lane.Options`.
