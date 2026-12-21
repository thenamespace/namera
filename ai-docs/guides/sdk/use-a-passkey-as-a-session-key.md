# Use a passkey as a session key

Make a WebAuthn passkey the session key of a Namera session with SessionKey.passkey, so every operation needs a prompt on the device that holds it.

This guide makes a passkey the session key of a session, then sends an operation the passkey signs.

`SessionKey.passkey` is `@stability experimental`.

## Prerequisites

- An account with Smart Sessions. See [Install Smart Sessions](./install-smart-sessions.md).
- A passkey's credential id and P-256 public key, from viem's `createWebAuthnCredential`.
- A session and a grant flow. See [Define a session](./define-a-session.md) and
  [Create a grant](./create-a-grant.md).

## When to use a passkey

A passkey session key signs on a device, with a prompt the person there must accept. Use it when each operation should
need someone present, such as an app that acts within limits but only while its user taps to confirm.

For an agent that runs on its own, use a secp256k1 key. See [Create a session key](./create-a-session-key.md).

A passkey session key is not an owner. It can do only what its session allows, and the owner can revoke it. To make a
passkey an owner, see [Add a passkey owner](./add-a-passkey-owner.md).

## Make the session key

```ts
// session.ts
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { type Hex, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

export const sessionKey = SessionKey.passkey({ publicKey: process.env.PASSKEY_PUBLIC_KEY as Hex })

sessionKey.type // => "passkey"
sessionKey.passkeys[0]?.requireUserVerification // => true

export const session = Session.from({
  signer: sessionKey,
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

`SessionKey.passkey` takes the passkey's uncompressed P-256 public key, such as a viem WebAuthn account's `publicKey`.
Only the public key goes to the owner.

The passkey must assert user verification (a biometric or a PIN) unless you pass `requireUserVerification: false`.

The owner then signs a grant for `session` as for any session. See [Create a grant](./create-a-grant.md).

## Sign as the passkey

```ts
// agent.ts
import { Bundler, Grant } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex, encodeFunctionData, erc20Abi, parseUnits } from "viem"
import { createBundlerClient, toWebAuthnAccount } from "viem/account-abstraction"
import { baseSepolia } from "viem/chains"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const passkey = toWebAuthnAccount({
  credential: { id: process.env.PASSKEY_CREDENTIAL_ID as string, publicKey: process.env.PASSKEY_PUBLIC_KEY as Hex }
})

const agent = await Grant.toAccount(client, { grant: Grant.parse(process.env.GRANT as string), signer: passkey })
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
const { success } = await bundler.waitForUserOperationReceipt({ hash })

success // => true
```

The `signer` is viem's WebAuthn account for the passkey. Each operation prompts the device once.

`Grant.toAccount` checks the passkey is the session key. A passkey with another public key, or a secp256k1 account,
fails with `GrantError` (`SignerMismatch`).

## How the account checks it

Namera's **WebAuthnValidator** checks a passkey session key's signature. It reads the passkey from the session itself,
so nothing is installed on the account for it. Any account with Smart Sessions accepts a passkey session key, including
an account owned by a key.

The validator verifies P-256 with the chain's precompile where the chain has one, and in Solidity otherwise. The SDK
detects which and signs to match.

The SDK doesn't pin the passkey to a relying party: the validator accepts the passkey's assertions from any `rpId`. See
[WebAuthnValidator](https://namera.ai/docs/contracts/webauthn-validator) for how assertions are checked.

## Options

| Option                    | Default | What it does                                          |
| ------------------------- | ------- | ----------------------------------------------------- |
| `publicKey`               |         | The passkey's uncompressed P-256 public key, as hex   |
| `requireUserVerification` | `true`  | Refuse assertions without the User Verified flag      |

For several passkeys with a threshold, see [Require several keys](./require-several-keys.md). The full API is in
the [`SessionKey` reference](../../reference/session-key.md#passkey).

## Troubleshooting

### `SessionKeyError` (`InvalidPublicKey`)

The public key isn't an uncompressed P-256 key: 64 bytes, or 65 starting with `0x04`. Pass the `publicKey` of the
credential `createWebAuthnCredential` returned.

### `GrantError` (`SignerMismatch`)

The signer isn't the session's passkey. Rebuild the WebAuthn account from the same credential id and public key the
session was made with.

### `AccountError` (`SigningFailed`)

The person dismissed the prompt, or the authenticator failed. The authenticator's error is the reason's `cause`.

## Next steps

- [Require several keys](./require-several-keys.md)
- [Act as the agent](./act-as-the-agent.md)
- [Revoke a grant](./revoke-a-grant.md)
