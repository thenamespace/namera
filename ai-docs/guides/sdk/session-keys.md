# Session keys

What a Namera session key is: the AI agent's own ECDSA, passkey or threshold key, accepted only within a session, and the Keystore options for its private key.

A **session key** is the agent's key, which your account accepts only within a session. The agent generates it and
keeps the private key. The owner only ever sees its public part, an address or a passkey's public key, and puts that
in the session.

```mermaid
sequenceDiagram
  participant A as Agent
  participant O as Owner
  participant C as Chain
  A->>A: Keystore holds the private key (it never leaves)
  A->>O: The public part: an address
  O->>O: SessionKey.ecdsa(address), Session.from, Grant.create
  O->>A: The grant
  A->>C: Grant.toAccount signs each operation
  C->>C: The session validator checks the signature against the key
```

## Kinds of session key

A `SessionKey` value names the public keys and how many of them must sign. It holds no secret.

| Builder                       | Keys                       | Checked by              | Signer for `Grant.toAccount`           |
| ----------------------------- | -------------------------- | ----------------------- | -------------------------------------- |
| `SessionKey.ecdsa`            | One secp256k1 address      | `ECDSASessionValidator` | A viem local account                   |
| `SessionKey.ecdsaThreshold`   | Up to 115 addresses        | `ECDSASessionValidator` | At least `threshold` viem local accounts |
| `SessionKey.passkey`          | One P-256 passkey          | `WebAuthnValidator`     | A viem WebAuthn account                |
| `SessionKey.passkeyThreshold` | Up to 16 passkeys          | `WebAuthnValidator`     | At least `threshold` WebAuthn accounts |

```ts
// session-key.ts
import { SessionKey } from "@namera-ai/sdk"

const single = SessionKey.ecdsa("0x70997970c51812dc3a010c7d01b50e0d17dc79c8")
const twoOfThree = SessionKey.ecdsaThreshold({
  threshold: 2,
  signers: [
    "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
  ]
})

console.log(single.signers, single.threshold)
console.log(twoOfThree.signers[0])
```

```text
[ '0x70997970C51812dc3A010C7d01b50e0d17dc79C8' ] 1
0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65
```

The builders checksum and sort the signers. An invalid address, a duplicate or a threshold outside 1 to the number
of signers throws `SessionKeyError`.

## ECDSA session keys

An ECDSA session key is a secp256k1 key, the same kind as an Ethereum account. The session names its address, and
the agent signs with any viem local account for that address. This is the usual choice for a server-side agent.

## Passkey session keys

A passkey session key is a P-256 passkey, named by its public key. `WebAuthnValidator` checks it from the session's
own config, so nothing is installed on the account. Each assertion must carry user verification unless the passkey
was added with `requireUserVerification: false`. Use it when a person approves each of the agent's operations on a
device. See [Use a passkey as a session key](./use-a-passkey-as-a-session-key.md).

## Threshold keys

A threshold key splits the agent's authority over several keys, `threshold` of which sign each operation: for
example two of three agent processes, so one compromised host can't act alone. The agent passes at least
`threshold` signers to `Grant.toAccount`. See [Require several keys](./require-several-keys.md).

## Signatures are bound to the session

The session key signs each operation hash bound to the session's permission id, as
`keccak256(abi.encode(hash, permissionId))`. The session validator checks exactly that. A signature for one session
can't be replayed under another session of the same key.

## Key and Keystore

A **keystore** holds the agent's private keys and signs inside the store, so the private key never leaves it. The
SDK has two modules for this:

- `Keystore` creates, lists, removes and signs with keys in a store.
- `Key` is the public half of a stored key: its id, label, curve, public key and creation time.
  `Key.address(key, "eip155")` gives a secp256k1 key's Ethereum address.

`Keystore.toAccount` turns a secp256k1 key into a viem local account, which is the signer `Grant.toAccount` takes.

```ts
// agent-key.ts
import { Key, Keystore, SessionKey } from "@namera-ai/sdk"

const store = Keystore.memory()
const key = await Keystore.create(store, { curve: "secp256k1", label: "agent-1" })

export const signer = await Keystore.toAccount(store, { id: key.id })
export const sessionKey = SessionKey.ecdsa(Key.address(key, "eip155"))

console.log(signer.address === sessionKey.signers[0])
```

```text
true
```

The agent sends `Key.address(key, "eip155")` to the owner. The owner builds the session around it, and the agent
signs with `signer`.

## Where keys live

Pick the store by where the agent runs and how long its keys must last.

| Store                                  | Import                   | Where the private key lives                                 |
| -------------------------------------- | ------------------------ | ----------------------------------------------------------- |
| `Keystore.memory()`                    | `@namera-ai/sdk`         | Process memory, lost when the process ends                  |
| `Keystore.encryptedJson({ password })` | `@namera-ai/sdk`         | Encrypted JSON you save yourself, in any runtime            |
| `Keystore.from({ … })`                 | `@namera-ai/sdk`         | Your own backend: a KMS, an HSM or a wallet provider        |
| `Keystore.file({ path, password })`    | `@namera-ai/sdk/node`    | One encrypted `0600` file per key, in Node, Bun or Deno     |
| `Keystore.osKeychain({ service })`     | `@namera-ai/sdk/node`    | The OS keychain, with the optional `@napi-rs/keyring`       |
| `Keystore.webCrypto()`                 | `@namera-ai/sdk/browser` | Non-extractable P-256 keys in the browser's IndexedDB       |

`Keystore.from` needs only `get` and `sign` for keys a provider manages, and checks every signature against the key
before it leaves the store. A provider that waits for a person's approval fails with `KeystoreError`
(`ApprovalRequired`). See [Store keys safely](./store-keys-safely.md).

`Keystore.webCrypto` holds P-256 keys only, because browsers have no secp256k1. Those keys can't be session keys
yet: they need a P-256 session validator, which Namera plans to add after launch. Use `Keystore.encryptedJson` for an
ECDSA session key in a browser.

> **A leaked session key acts until the grant ends**
>
>   **Whoever holds the session key and the grant can use the session.** Keep the key in a store that doesn't export
>   it, keep sessions short, and revoke the grant as soon as a key may be exposed.

## Rotating a key

`Grant.renew` replaces a grant's session key in one owner operation. The new session keeps the same policies, and
limits with a usage key keep counting. See [Renew, extend or update a grant](./renew-extend-or-update-a-grant.md).

## Next steps

- [Create a session key](./create-a-session-key.md): make the agent's key.
- [Store keys safely](./store-keys-safely.md): pick and configure a store.
- [Sessions and policies](./sessions-and-policies.md): what the key may do.
