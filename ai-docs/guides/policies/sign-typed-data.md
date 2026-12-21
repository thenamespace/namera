# Sign typed data

Sign one kind of EIP-712 message for one app, with rules on its fields.

Builder: `Policy.signTypedData`

Some apps don't need a transaction, only a signature: a gasless permit, an order, a login. This lets the agent sign
one kind of message for one app, and checks what's in it. For example: a USDC permit to one spender for at most 5 USDC.

## When to use it

- Off-chain orders, permits and other EIP-712 signatures your agent makes on your account's behalf.

## Use it

```ts
// permit.ts
import { Policy } from "@namera-ai/sdk"

export const permit = Policy.signTypedData({
  domain: {
    name: "USD Coin",
    version: "2",
    chainId: 8453,
    verifyingContract: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
  },
  types: {
    Permit: [
      { name: "owner", type: "address" },
      { name: "spender", type: "address" },
      { name: "value", type: "uint256" },
      { name: "nonce", type: "uint256" },
      { name: "deadline", type: "uint256" }
    ]
  },
  primaryType: "Permit",
  message: { spender: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: { lte: 5_000000n } }
})
```

## Options

| Option        | Type                     | What it does                                           |
| ------------- | ------------------------ | ------------------------------------------------------ |
| `domain`      | EIP-712 domain           | The app's domain. It needs a `verifyingContract`.      |
| `types`       | EIP-712 types            | The message's types.                                   |
| `primaryType` | string                   | The one type it may sign.                              |
| `message`     | conditions, by field     | Optional. Conditions on the message's fields.          |

## How it's enforced

The account verifies the signature through ERC-1271, using ERC-7739's `TypedDataSign`. Session signatures always
carry the typed data, so `SignaturePolicy` reads the fields that were actually signed and checks each condition on
chain.

## Good to know

- Field conditions apply to atomic fields: `address`, `uintN`, `bool` and `bytesN`. `string` and `bytes` compare for
  equality, by hash.
- Personal messages (`signMessage`) aren't supported: Smart Sessions verifies only ERC-7739 typed data.
