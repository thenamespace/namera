# Session keys

The session key is the agent's secret: every operation needs its signature, so a leaked grant alone can't act. Create
it where the agent runs and send the owner only its address. On a server, keep it in a `Keystore`, never in source.

## Guides

- [Create a session key](../../guides/sdk/create-a-session-key.md) Generate an AI agent's key in a Keystore and turn its address into a Namera session key with SessionKey.ecdsa, so the private key never leaves the agent.
- [Store keys safely](../../guides/sdk/store-keys-safely.md) Keep an AI agent's session keys in a Namera Keystore: in memory, an encrypted file, the OS keychain or the browser, and sign with Keystore.toAccount.
- [Use a passkey as a session key](../../guides/sdk/use-a-passkey-as-a-session-key.md) Make a WebAuthn passkey the session key of a Namera session with SessionKey.passkey, so every operation needs a prompt on the device that holds it.
- [Require several keys](../../guides/sdk/require-several-keys.md) Make a Namera session key that needs several keys or passkeys to sign each operation with SessionKey.ecdsaThreshold, so one stolen agent key can't act alone.
