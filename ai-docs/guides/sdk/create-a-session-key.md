# Create a session key

Generate an AI agent's key in a Keystore and turn its address into a Namera session key with SessionKey.ecdsa, so the private key never leaves the agent.

This guide generates a key for the agent and turns it into the session key a session runs on.

`SessionKey` and `Keystore` are `@stability experimental`.

## Prerequisites

- `@namera-ai/sdk` and `viem` installed. See [Installation](./installation.md).
- A place to keep the agent's key. See [Store keys safely](./store-keys-safely.md).

## Who holds what

The **agent** generates its own key and keeps it. Only the key's address goes to the owner, who puts it in the session.

The private key never needs to leave the agent. The owner never sees it, and the grant doesn't contain it.

## Generate the agent's key

```ts
// agent-key.ts
import { Key, Keystore } from "@namera-ai/sdk"
import { Keystore as NodeKeystore } from "@namera-ai/sdk/node"

export const store = NodeKeystore.file({ path: "./keys", password: process.env.KEYS_PASSWORD as string })

export const key = await Keystore.create(store, { curve: "secp256k1", label: "checkout-agent" })
export const address = Key.address(key, "eip155")

key.curve // => "secp256k1"
```

`Keystore.create` makes a key inside the store and returns its public half: `id`, `label`, `curve`, `publicKey` and
`createdAt`. The private key stays in the store.

`Key.address` returns the key's EVM address, checksummed. Session keys use secp256k1, so create the key on that curve.

Keep `key.id`. The agent needs it to sign later. Any viem local account works as a session key too, such as one from
`privateKeyToAccount(generatePrivateKey())`, but then you keep the private key yourself.

## Make the session key

```ts
// session-key.ts
import { SessionKey } from "@namera-ai/sdk"

import { address } from "./agent-key.ts"

export const sessionKey = SessionKey.ecdsa(address)

sessionKey.type // => "ecdsa"
sessionKey.signers[0] === address // => true
sessionKey.threshold // => 1
```

`SessionKey.ecdsa` takes the agent's address and returns a session key of one secp256k1 key. It's a plain value: send it,
or the address, to the owner.

On chain, `ECDSASessionValidator` checks the session key's signature on each operation. See
[ECDSASessionValidator](https://namera.ai/docs/contracts/ecdsa-session-validator).

`SessionKey.ecdsa` throws `SessionKeyError` (`InvalidAddress`) for a value that isn't an address.

## Put it in a session

The owner puts the session key in a session as its `signer`, then signs a grant.

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

export const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({
      token: USDC,
      to: ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"],
      amount: { lte: parseUnits("50", 6) }
    }),
    Policy.spend({ token: USDC, amount: parseUnits("200", 6), period: "day" })
  ]
})
```

The session commits to its session key. A grant for this session only accepts operations that key signs.

See [Define a session](./define-a-session.md) and [Create a grant](./create-a-grant.md) for the rest.

## Sign as the agent

Once the agent has the grant, it turns its stored key into a viem account and passes it as the `signer`.

```ts
// agent.ts
import { Grant, Keystore } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { baseSepolia } from "viem/chains"

import { key, store } from "./agent-key.ts"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const signer = await Keystore.toAccount(store, { id: key.id })

const agent = await Grant.toAccount(client, { grant: Grant.parse(process.env.GRANT as string), signer })
```

`Keystore.toAccount` returns a viem account that signs with the stored key. The key itself stays in the store.

`Grant.toAccount` checks that `signer` is the session key. Any other key fails with `GrantError` (`SignerMismatch`).

## The session key's address

The session key's address is the agent's key address, the one in `sessionKey.signers`. It is not the account's address.

The agent acts **as the owner's account**: `agent.address` from `Grant.toAccount` is the account's address. Calls come
from the account, and the account pays for gas, or a paymaster does.

The session key's address needs no funds. Nothing is sent from it, and it never appears as the sender of an operation.

## Troubleshooting

### `SessionKeyError` (`InvalidAddress`)

The value passed to `SessionKey.ecdsa` isn't a 20-byte hex address. Pass `Key.address(key, "eip155")` or a viem
account's `address`.

### `GrantError` (`SignerMismatch`)

The signer given to `Grant.toAccount` isn't the session key in the grant. Load the key whose address the owner put in
the session.

### `KeystoreError` (`CurveUnsupported`) from `Keystore.toAccount`

The key isn't secp256k1. Only secp256k1 keys become viem accounts. Create the session key on that curve.

## Next steps

- [Store keys safely](./store-keys-safely.md)
- [Require several keys](./require-several-keys.md)
- [Use a passkey as a session key](./use-a-passkey-as-a-session-key.md)
- [Act as the agent](./act-as-the-agent.md)
