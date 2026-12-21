# Require several keys

Make a Namera session key that needs several keys or passkeys to sign each operation with SessionKey.ecdsaThreshold, so one stolen agent key can't act alone.

This guide makes a session key that needs two of three keys to sign each operation, and sends one as the agent.

`SessionKey.ecdsaThreshold` and `SessionKey.passkeyThreshold` are `@stability experimental`.

## Prerequisites

- An account with Smart Sessions. See [Install Smart Sessions](./install-smart-sessions.md).
- Several agent keys, each in its own store. See [Store keys safely](./store-keys-safely.md).
- A session and a grant flow. See [Define a session](./define-a-session.md).

## When to use a threshold

A threshold session key splits the agent's authority over several keys. An operation needs `threshold` of them to sign.

Use it when one key shouldn't be enough: for example, two of three agent processes on different machines, or an agent
key plus a reviewer's key.

All the signatures go in one operation, so the keys that sign must be at hand where the operation is sent.

## Make the session key

```ts
// session-key.ts
import { SessionKey } from "@namera-ai/sdk"

export const sessionKey = SessionKey.ecdsaThreshold({
  threshold: 2,
  signers: [
    "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
  ]
})

sessionKey.threshold // => 2
sessionKey.signers[0] // => "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
```

`SessionKey.ecdsaThreshold` checksums the signers and sorts them in ascending order, as `ECDSASessionValidator` needs.
The order you pass doesn't matter.

`threshold` must be a whole number from 1 to the number of signers. A session key holds up to 115 signers, which is what
a validator's config fits.

Put the session key in a session as its `signer`, then sign the grant. See [Create a grant](./create-a-grant.md).

## Sign with enough keys

```ts
// agent.ts
import { Bundler, Grant, Keystore } from "@namera-ai/sdk"
import { Keystore as NodeKeystore } from "@namera-ai/sdk/node"
import { createPublicClient, encodeFunctionData, erc20Abi, http, parseUnits } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { baseSepolia } from "viem/chains"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const store = NodeKeystore.file({ path: "./keys", password: process.env.KEYS_PASSWORD as string })

const first = await Keystore.toAccount(store, { id: process.env.FIRST_KEY_ID as string })
const second = await Keystore.toAccount(store, { id: process.env.SECOND_KEY_ID as string })

const agent = await Grant.toAccount(client, {
  grant: Grant.parse(process.env.GRANT as string),
  signer: [first, second]
})
const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const hash = await bundler.sendUserOperation({
  calls: [
    {
      to: USDC,
      data: encodeFunctionData({
        abi: erc20Abi,
        functionName: "transfer",
        args: ["0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65", parseUnits("25", 6)]
      })
    }
  ]
})
```

`signer` takes a list. Pass at least `threshold` of the session key's signers, in any order.

`Grant.toAccount` checks every signer belongs to the session key. A key that doesn't, or fewer keys than the threshold,
fails with `GrantError` (`SignerMismatch`) before anything is signed.

Extra signers are fine: the agent signs with the first `threshold` of them.

## Several passkeys

`SessionKey.passkeyThreshold` does the same with passkeys:

```ts
// passkeys.ts
import { SessionKey } from "@namera-ai/sdk"
import type { Hex } from "viem"

export const sessionKey = SessionKey.passkeyThreshold({
  threshold: 2,
  passkeys: [
    { publicKey: process.env.LAPTOP_PUBLIC_KEY as Hex },
    { publicKey: process.env.PHONE_PUBLIC_KEY as Hex },
    { publicKey: process.env.SECURITY_KEY_PUBLIC_KEY as Hex, requireUserVerification: false }
  ]
})
```

Each passkey takes its own `requireUserVerification`, `true` by default. A passkey session key holds up to 16 passkeys.

The agent passes the passkeys' WebAuthn accounts as `signer`, and each one prompts its device. See
[Use a passkey as a session key](./use-a-passkey-as-a-session-key.md).

A session key is all secp256k1 keys or all passkeys. It can't mix the two.

> **Fewer keys than the threshold stops the agent**
>
>   If fewer than `threshold` keys remain, no operation can be signed under the session. Grant a new session with new
>   keys, and revoke the old grant.

## Troubleshooting

### `SessionKeyError` (`InvalidThreshold`)

The threshold is not a whole number from 1 to the number of signers.

### `SessionKeyError` (`DuplicateSigner`)

The same address, in any letter case, or the same passkey appears twice.

### `SessionKeyError` (`TooManySigners`) or (`NoSigners`)

There are more than 115 signers (16 passkeys), or none.

### `GrantError` (`SignerMismatch`)

`Grant.toAccount` got fewer signers than the threshold, or a signer that isn't in the session key. The message says
which.

## Next steps

- [Store keys safely](./store-keys-safely.md)
- [Act as the agent](./act-as-the-agent.md)
- [Revoke a grant](./revoke-a-grant.md)
