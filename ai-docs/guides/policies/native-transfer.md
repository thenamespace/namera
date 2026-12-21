# Send ETH

Send native currency to the addresses you list, up to a cap.

Builder: `Policy.nativeTransfer`

The agent may send ETH (or the chain's own currency) to the people or wallets you list, and no one else. You can cap
each payment, for example at 0.05 ETH.

## When to use it

- Topping up another wallet, paying in ETH, refunding gas to a known address.
- Pair it with [Native spending limit](./value.md) for a budget per day or week.

## Use it

```ts
// send-eth.ts
import { Policy } from "@namera-ai/sdk"
import { parseEther } from "viem"

const treasury = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

export const send = Policy.nativeTransfer({
  to: [treasury],
  value: { lte: parseEther("0.05") } // at most 0.05 ETH per transfer
})
```

## Options

| Option  | Type            | What it does                                        |
| ------- | --------------- | --------------------------------------------------- |
| `to`    | address or list | Who it may send to. Required.                       |
| `value` | condition       | Optional. A condition on each transfer's amount, in wei. |

A **condition** is the value itself (equal to), a list (one of), or one bound: `{ lt }`, `{ lte }`, `{ gt }`,
`{ gte }` or `{ between: [low, high] }`. Bounds compare unsigned integers only.

## How it's enforced

The session allows plain sends (no calldata) to each listed address, and checks the value sent before the call runs.

## Good to know

- Only plain sends count as native transfers. Calling a contract with value is a [Call one function](./function.md)
  with a `value` condition.
- The cap is per transfer. [Native spending limit](./value.md) caps the total across the session.
