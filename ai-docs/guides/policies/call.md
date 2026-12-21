# Call by selector

A function by its 4-byte selector, with any arguments.

Builder: `Policy.call`

The agent may use one function of a contract, named by its short code (the selector), with whatever inputs it likes.
It's the blunt version of [Call one function](./function.md): quicker to write, but it can't check what the agent
passes in.

## When to use it

- You don't have the contract's ABI, only the selector.
- The function's arguments genuinely don't matter, such as a `claim()` with none.

`Session.validate` warns when a session uses it: a call policy with argument conditions is almost always safer.

## Use it

```ts
// claim.ts
import { Policy } from "@namera-ai/sdk"

export const claim = Policy.call({
  to: "0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD",
  selector: "0x4e71d92d" // claim()
})
```

## Options

| Option     | Type      | What it does                                         |
| ---------- | --------- | ---------------------------------------------------- |
| `to`       | address   | The contract it may call.                            |
| `selector` | bytes4    | The function's 4-byte selector.                      |
| `value`    | condition | Optional. A condition on the native currency sent.   |

## How it's enforced

The session gets an action for the contract and selector, allowed by `AllowPolicy`. A `value` condition is checked by
`ArgPolicy`.

## Good to know

- Any arguments pass. If a recipient or an amount matters, use [Call one function](./function.md) instead.
