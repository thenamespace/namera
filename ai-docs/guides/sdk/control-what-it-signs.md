# Control what it signs

Let an AI agent's session key sign one kind of EIP-712 typed data, such as a USDC permit, with conditions on its fields using Namera's Policy.signTypedData.

This guide lets an agent sign one kind of EIP-712 typed data, such as a USDC permit, with conditions on the fields it
may sign.

`Policy` is `@stability experimental`: its API can change in a minor release.

## Prerequisites

- A session: [Define a session](./define-a-session.md).
- The app's EIP-712 domain and types, from its contract or documentation.

## How session signatures work

The agent signs for the account through ERC-1271, as an ERC-7739 `TypedDataSign` signature. A contract that asks the
account to verify it, such as a token's `permit`, gets a valid answer only when a signing policy allows the typed
data.

A session signs nothing by default. Each `Policy.signTypedData` allows one primary type for one app domain.

## Allow a typed-data struct

`Policy.signTypedData` takes the app's domain, its types, the primary type the agent may sign, and conditions on the
message's fields.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e" // USDC on Base Sepolia
const spender = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65" // the app that pulls the payment
const validUntil = Session.expiresIn({ days: 7 })

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil,
  policies: [
    Policy.signTypedData({
      domain: { name: "USDC", version: "2", chainId: 84532, verifyingContract: USDC },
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
      message: {
        spender,
        value: { lte: parseUnits("5", 6) },
        deadline: { lte: BigInt(validUntil) }
      }
    }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Session.validate(session).ok // => true
```

The agent may sign USDC permits to one spender, for at most 5 USDC, expiring no later than the session. It may sign
nothing else.

`domain` needs a `verifyingContract`: only that contract can check the signature. Base Sepolia's USDC names its domain
`"USDC"`, version `"2"`.

Every session signature carries the typed data it signs, and the `SignaturePolicy` contract reads the signed fields
on chain. The conditions bind what the session key actually signed.

A session with only signing policies is valid: it passes the `NO_CALL_POLICY` check. It still needs `Policy.gas`.

## Which fields take conditions

`message` maps field names to conditions, in the forms of [Check call arguments](./check-call-arguments.md). A
field left out may be anything.

| Field type                         | Takes                                       |
| ---------------------------------- | ------------------------------------------- |
| `uint8` to `uint256`               | Any condition, bounds included              |
| `address`, `bool`, `bytes1` to `bytes32` | A value or a list                     |
| `string`, `bytes`                  | A value or a list, compared by hash         |
| A nested struct or an array        | None (`UNSUPPORTED_CONDITION`)              |

A Permit2 permit keeps its amount in a nested struct, so a policy can't cap it. Allow Permit2 signatures only for
spenders you trust with the full amount.

Each signature is checked on its own. A cap on `value` limits each permit, not their total.

> **Signed permits bypass Policy.spend**
>
> **A permit lets its spender move tokens without a call, so `Policy.spend` never counts it.** Give every permit
> policy a condition on `spender` and on `value`, and bound `deadline` by the session's end, so a permit can't outlive
> the session.

## Sign as the agent

The agent signs with `signTypedData` on its account from `Grant.toAccount`. See
[Act as the agent](./act-as-the-agent.md).

The account accepts a session signature once the session is enabled on that chain. The agent's first operation
enables it, so send one before relying on signatures. A signature before that fails with `SessionNotEnabled`.

With `check` on, the default, the agent's account checks the typed data against the session's signing policies
before the session key signs.

## Personal messages

`Policy.signMessage` exists, but Smart Sessions verifies typed data only. `Session.validate` refuses a session with it
(`SIGN_MESSAGE_UNSUPPORTED`), and the agent's account doesn't support `signMessage`. Ask the app for an EIP-712 message
instead.

## Options

| Option        | Type                         | Meaning                                                              |
| ------------- | ---------------------------- | -------------------------------------------------------------------- |
| `domain`      | EIP-712 domain               | The app's domain. `verifyingContract` is required.                   |
| `types`       | EIP-712 types                | The struct definitions of the typed data.                            |
| `primaryType` | `string`                     | The one struct the agent may sign.                                   |
| `message`     | Conditions by field name     | Optional. Conditions on the struct's atomic fields.                  |

See [`Policy.signTypedData`](../../reference/policy.md#signtypeddata) and the
[SignaturePolicy contract](https://namera.ai/docs/contracts/signature-policy).

## Troubleshooting

### `SignatureNotAllowed`

No signing policy allows the typed data: another domain, another primary type, or a field its conditions reject.
Sign what the session allows, or ask the owner for a session that allows it.

### `SIGNS_FOR_ACCOUNT`

`Session.validate`, given `account`, refuses a policy whose `verifyingContract` is the account itself. The account
would accept such a signature as the owner's.

### `INVALID_TYPED_DATA`

`types` doesn't define `primaryType`, or the domain or types can't be encoded. Check them against the app's
contract.

### `INVALID_ADDRESS`

The domain has no `verifyingContract`, or it isn't an address. Add the address of the contract that verifies the
signature.

## Next steps

- [Allow token approvals](./allow-token-approvals.md)
- [Act as the agent](./act-as-the-agent.md)
- [Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md)
