# SessionKey

Session keys: the agent's signer as a session sees it.

The agent generates its key; only the address goes to the
owner, who puts it in the session.

**Details**

A session key is checked on chain by `ECDSASessionValidator`: one key (`ecdsa`) or `threshold` of several
(`ecdsaThreshold`) sign each user operation, bound to the session's permission id. The key itself is any viem account the agent controls, such as a
`Keystore` key through `Keystore.toAccount`. A passkey session key (`passkey`, `passkeyThreshold`) is checked by
`WebAuthnValidator` from the session's own config, so the passkey needs no installation on the account.

```ts
import { SessionKey } from "@namera-ai/sdk"
```

## Models

### SessionKey

`Since 2.0.0` `Experimental`

A session key: `threshold` of its secp256k1 `signers` (checksummed, ascending), or of its `passkeys` (ordered by
credential id), sign the session's user operations.

```ts
export type SessionKey = Ecdsa | Passkey
```

### Ecdsa

`Since 2.0.0` `Experimental`

A session key of secp256k1 keys, checked by `ECDSASessionValidator`.

```ts
export type Ecdsa = EcdsaSessionKey
```

### Passkey

`Since 2.0.0` `Experimental`

A session key of passkeys, checked by `WebAuthnValidator` from the session's config.

```ts
export type Passkey = PasskeySessionKey
```

## Guards

### isSessionKey

`Since 2.0.0` `Experimental`

Checks whether a value is a `SessionKey`.

```ts
export declare const isSessionKey: (u: unknown) => u is SessionKey
```

## Conversions

### toValidatorData

`Since 2.0.0` `Experimental`

Returns what the session key's validator reads, a session's `sessionValidatorInitData` in Smart Sessions:
`ECDSASessionValidator`'s `abi.encode(uint256 threshold, address[] signers)`, or `WebAuthnValidator`'s
`abi.encode(uint256 threshold, (bytes32 x, bytes32 y, bool requireUserVerification, bytes32 rpIdHash)[])`.

**When to use**

Use when building Smart Sessions' session struct yourself; `Session` does it for you.

```ts
export declare const toValidatorData: (sessionKey: SessionKey) => `0x${string}`
```

## Constructors

### ecdsa

`Since 2.0.0` `Experimental`

A session key of one secp256k1 key: the agent's address.

**Gotchas**

Throws `SessionKeyError` (`InvalidAddress`) for a value that is not an address.

```ts
export function ecdsa(address: string): Ecdsa
```

```ts
import { SessionKey } from "@namera-ai/sdk"

const sessionKey = SessionKey.ecdsa("0x70997970c51812dc3a010c7d01b50e0d17dc79c8")

sessionKey.signers // => ["0x70997970C51812dc3A010C7d01b50e0d17dc79C8"]
sessionKey.threshold // => 1
```

#### `ecdsa.ErrorType`

The errors `SessionKey.ecdsa` can throw.

```ts
export type ErrorType = SessionKeyError.SessionKeyError
```

### ecdsaThreshold

`Since 2.0.0` `Experimental`

A session key of several secp256k1 keys, `threshold` of which must sign. The signers are sorted for you.

**When to use**

Use to split an agent's authority over several keys, such as two of three agent processes.

**Gotchas**

Throws `SessionKeyError`: `NoSigners`, `TooManySigners` over 115 signers (what a validator's config holds),
`InvalidAddress`, `DuplicateSigner`, or `InvalidThreshold` for a threshold outside 1 to the number of signers.

```ts
export function ecdsaThreshold(options: ecdsaThreshold.Options): Ecdsa
```

```ts
import { SessionKey } from "@namera-ai/sdk"

const sessionKey = SessionKey.ecdsaThreshold({
  threshold: 2,
  signers: [
    "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
  ]
})

sessionKey.signers[0] // => "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
```

#### `ecdsaThreshold.Options`

How many signers must sign, and the signers' addresses.

| Name | Type | Description |
| --- | --- | --- |
| `threshold` | `number` |  |
| `signers` | `ReadonlyArray<string>` |  |

#### `ecdsaThreshold.ErrorType`

The errors `SessionKey.ecdsaThreshold` can throw.

```ts
export type ErrorType = SessionKeyError.SessionKeyError
```

### passkey

`Since 2.0.0` `Experimental`

A session key of one passkey: its P-256 public key, such as a viem WebAuthn account's `publicKey`.

**Details**

The passkey must assert user verification unless `requireUserVerification` is `false`. `WebAuthnValidator`
checks the passkey from the session's config, so nothing is installed on the account.

**Gotchas**

Throws `SessionKeyError` (`InvalidPublicKey`) for a key that is not an uncompressed P-256 public key.

```ts
export function passkey(passkey: passkey.Passkey): Passkey
```

```ts
import { SessionKey } from "@namera-ai/sdk"

const sessionKey = SessionKey.passkey({
  publicKey:
    "0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c2964fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5"
})

sessionKey.type // => "passkey"
sessionKey.passkeys[0]?.requireUserVerification // => true
```

#### `passkey.Passkey`

A passkey's public key, and whether its assertions must carry user verification (default `true`).

| Name | Type | Description |
| --- | --- | --- |
| `publicKey` | `string` |  |
| `requireUserVerification?` | `boolean \| undefined` |  |

#### `passkey.ErrorType`

The errors `SessionKey.passkey` can throw.

```ts
export type ErrorType = SessionKeyError.SessionKeyError
```

### passkeyThreshold

`Since 2.0.0` `Experimental`

A session key of several passkeys, `threshold` of which must sign.

**Gotchas**

Throws `SessionKeyError`: `NoSigners`, `TooManySigners` over 16 passkeys, `InvalidPublicKey`, `DuplicateSigner`,
or `InvalidThreshold` for a threshold outside 1 to the number of passkeys.

```ts
export function passkeyThreshold(options: passkeyThreshold.Options): Passkey
```

#### `passkeyThreshold.Options`

How many passkeys must sign, and the passkeys.

| Name | Type | Description |
| --- | --- | --- |
| `threshold` | `number` |  |
| `passkeys` | `ReadonlyArray<passkey.Passkey>` |  |

#### `passkeyThreshold.ErrorType`

The errors `SessionKey.passkeyThreshold` can throw.

```ts
export type ErrorType = SessionKeyError.SessionKeyError
```
