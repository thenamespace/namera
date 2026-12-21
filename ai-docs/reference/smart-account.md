# SmartAccount

Smart accounts as viem builds them: build one from an implementation, connect to an existing one, detect what an address holds, install Smart Sessions, read and change its owners, and sign user operations on several chains with one passkey prompt.

**Details**

Every account Namera returns is viem's `SmartAccount`, so viem's bundler client, paymasters and wagmi use it
unchanged. `SmartAccount.from` takes the same options as viem's `toSmartAccount`; `KernelAccount.from` is built on
it and adds a read-only `namera` field with the account's type and version. Namera supports one account, Kernel 3.3
on EntryPoint 0.7, deployed or through EIP-7702: the operations here refuse any other.

**Gotchas**

viem 3 has a `SmartAccount` module too (`viem/erc4337`), whose `SmartAccount.from` takes the same options. Import
only one of them per file, or rename one.

```ts
import { SmartAccount } from "@namera-ai/sdk"
```

## Models

### Metadata

`Since 2.0.0` `Experimental`

What Namera records about an account it built, readable as `account.namera`.

```ts
export type Metadata<Type extends "kernel" = "kernel"> = internal.Metadata<Type>
```

### SmartAccount

`Since 2.0.0` `Experimental`

A smart account Namera built: viem's `SmartAccount`, with its `namera` metadata.

```ts
export type SmartAccount<Type extends Metadata["type"] = Metadata["type"]> = internal.NameraSmartAccount<Type>
```

### Implementation

`Since 2.0.0` `Experimental`

viem's smart account implementation: the options `SmartAccount.from` (and viem's `toSmartAccount`) take.

```ts
export type Implementation = SmartAccountImplementation
```

### Owner

`Since 2.0.0` `Experimental`

An owner of an account: a local key (`privateKeyToAccount`) or a JSON-RPC wallet account (EIP-1193), which signs
through the client.

```ts
export type Owner = Owner_
```

### Passkey

`Since 2.0.0` `Experimental`

A passkey owner: viem's WebAuthn account (`toWebAuthnAccount`), which signs with the device's authenticator.
Kernel accounts verify it through Namera's `WebAuthnValidator`.

```ts
export type Passkey = WebAuthnAccount
```

### Passkeys

`Since 2.0.0` `Experimental`

Several passkey owners of one account and how many of them must sign each operation (`threshold`, 1 by default).
An account holds up to 16 passkeys.

```ts
export type Passkeys = Exclude<PasskeyOwners.Owner, WebAuthnAccount>
```

### OwnerRef

`Since 2.0.0` `Experimental`

An owner as the owner functions take it: a key (an account or its address) or a passkey (a `Passkey`, or any
object with its `publicKey`, such as an entry of `getOwners`).

```ts
export type OwnerRef = owners.OwnerRef
```

### OwnerSet

`Since 2.0.0` `Experimental`

One owner validator of an account, as `getOwners` reads it: its key owners or passkeys, and how many must sign.

```ts
export type OwnerSet = owners.OwnerSet
```

### UserOperation

`Since 2.0.0` `Experimental`

A prepared user operation to sign, as viem's `prepareUserOperation` returns it.

```ts
export type UserOperation = UserOperationToSign
```

### Call

`Since 2.0.0` `Experimental`

A call an account makes, as viem's bundler client takes them.

```ts
export type Call = Call_
```

## Constructors

### from

`Since 2.0.0` `Experimental`

Builds viem's smart account from an implementation, with the implementation's failures as Namera's errors.

**When to use**

Use to build an account type Namera has no constructor for. For Kernel use `KernelAccount.from`, which computes the
implementation.

**Details**

Takes the same options as viem's `toSmartAccount` and returns the same account. When viem calls the
implementation's methods, their failures come out as Namera's errors: a signing method's as `AccountError`
(`SigningFailed`), a viem or ox error from any other method as a `ChainError`, each with the original error as
`cause`.

```ts
export function from<const implementation extends Implementation>(implementation: implementation, options?: RunOptions): Promise<from.ReturnType<implementation>>
```

```ts
import { SmartAccount } from "@namera-ai/sdk"

declare const implementation: SmartAccount.Implementation

const account = await SmartAccount.from(implementation)
```

#### `from.ReturnType`

viem's smart account built from the implementation.

```ts
export type ReturnType<implementation extends Implementation = Implementation> = ViemSmartAccount<implementation>
```

#### `from.ErrorType`

The errors `SmartAccount.from` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

### fromAddress

`Since 2.0.0` `Experimental`

Connects to an existing Kernel 3.3 account at an address, deployed or through EIP-7702, as `detect` finds it.

**When to use**

Use with Kernel 3.3 accounts created elsewhere, such as with ZeroDev's SDK.

**Gotchas**

Fails with `AccountError` (`NotSupported`) for an undeployed account or any account but Kernel 3.3. An EIP-7702 account needs its
own local key as the owner.

```ts
export function fromAddress(options: fromAddress.Options): Promise<fromAddress.ReturnType>
```

```ts
import { SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { base } from "viem/chains"

const client = createPublicClient({ chain: base, transport: http() })
const owner = privateKeyToAccount("0x0123456789012345678901234567890123456789012345678901234567890123")
const account = await SmartAccount.fromAddress({
  client,
  address: "0x0000000000000000000000000000000000000001",
  owner
})
```

#### `fromAddress.Options`

The client, the account's address, and its owner (or `owners`, for several passkeys). Passkey owners work for
accounts that are not EIP-7702: one passkey, or `{ passkeys, threshold }` when more than one must sign.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `client` | `AccountClient` |  |
| `address` | `Hex` |  |
| `owner?` | `Owner \| Passkey \| Passkeys \| undefined` |  |
| `owners?` | `ReadonlyArray<Owner> \| ReadonlyArray<Passkey> \| undefined` |  |

#### `fromAddress.ReturnType`

What `SmartAccount.fromAddress` resolves to.

```ts
export type ReturnType = SmartAccount
```

#### `fromAddress.ErrorType`

The errors `SmartAccount.fromAddress` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

### installSessionsCalls

`Since 2.0.0` `Experimental`

Returns the calls that install Smart Sessions on an account, with SessionHook to run sessions' execution policies,
to batch with other calls in one user operation.

```ts
export declare const installSessionsCalls: (account: SmartAccount) => ReadonlyArray<Call>
```

### addOwnerCalls

`Since 2.0.0` `Experimental`

Returns the calls that adds a key or a passkey to the account's owner validator of that kind, to batch with other calls in one user operation.

**Details**

Adds passkeys; Kernel's key validator holds one key: change it with `replaceOwner`. Fails with `OwnerExists`, or `OperationNotSupported` for a key or when the account has no owners of that kind (`addOwnerValidator` adds them).

```ts
export function addOwnerCalls(account: SmartAccount, options: addOwnerCalls.Options): Promise<ReadonlyArray<Call>>
```

#### `addOwnerCalls.Options`

The owner to add: a key (an account or its address) or a passkey.

```ts
export type Options = {
  readonly owner: OwnerRef
} & RunOptions
```

#### `addOwnerCalls.ErrorType`

The errors `SmartAccount.addOwnerCalls` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

### removeOwnerCalls

`Since 2.0.0` `Experimental`

Returns the calls that removes a key or a passkey from the account, to batch with other calls in one user operation.

**Details**

Refuses with `ThresholdUnreachable` when fewer owners than the threshold would remain, and with `OwnerNotFound` for an owner the account doesn't have. Kernel's one key can't be removed (`OperationNotSupported`): replace it with `replaceOwner`.

```ts
export function removeOwnerCalls(account: SmartAccount, options: removeOwnerCalls.Options): Promise<ReadonlyArray<Call>>
```

#### `removeOwnerCalls.Options`

The owner to remove: a key (an account or its address) or a passkey.

```ts
export type Options = {
  readonly owner: OwnerRef
} & RunOptions
```

#### `removeOwnerCalls.ErrorType`

The errors `SmartAccount.removeOwnerCalls` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

### setThresholdCalls

`Since 2.0.0` `Experimental`

Returns the calls that sets how many of the account's keys or passkeys must sign, to batch with other calls in one user operation.

**Details**

Works for passkeys; Kernel's key validator holds one key (`OperationNotSupported`). Fails with `ThresholdUnreachable` for a threshold outside 1 to the number of owners.

```ts
export function setThresholdCalls(account: SmartAccount, options: setThresholdCalls.Options): Promise<ReadonlyArray<Call>>
```

#### `setThresholdCalls.Options`

The new threshold, and which owners it is for when the account has both keys and passkeys.

```ts
export type Options = {
  readonly threshold: number
  readonly owners?: "key" | "passkey" | undefined
} & RunOptions
```

#### `setThresholdCalls.ErrorType`

The errors `SmartAccount.setThresholdCalls` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

### replaceOwnerCalls

`Since 2.0.0` `Experimental`

Returns the calls that replaces an owner with another of the same kind, in one operation, to batch with other calls in one user operation.

**Details**

This is how a Kernel account rotates its key. For passkeys it adds the new one before removing the old.

```ts
export function replaceOwnerCalls(account: SmartAccount, options: replaceOwnerCalls.Options): Promise<ReadonlyArray<Call>>
```

#### `replaceOwnerCalls.Options`

The owner to replace and its replacement, both keys or both passkeys.

```ts
export type Options = {
  readonly owner: OwnerRef
  readonly with: OwnerRef
} & RunOptions
```

#### `replaceOwnerCalls.ErrorType`

The errors `SmartAccount.replaceOwnerCalls` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

### addOwnerValidatorCalls

`Since 2.0.0` `Experimental`

Returns the calls that gives the account a second kind of owner: passkeys on an account owned by a key, or a key on one owned by passkeys, to batch with other calls in one user operation.

**Details**

Either kind can then sign: build the account with `SmartAccount.fromAddress` and the owner that signs. The new validator is installed next to the root, allowed to validate `execute`.

```ts
export function addOwnerValidatorCalls(account: SmartAccount, options: addOwnerValidatorCalls.Options): Promise<ReadonlyArray<Call>>
```

#### `addOwnerValidatorCalls.Options`

The owner of the new kind: a key for an account owned by passkeys, or passkeys for one owned by a key.

```ts
export type Options = {
  readonly owner: Hex | Owner | Passkey | Passkeys
} & RunOptions
```

#### `addOwnerValidatorCalls.ErrorType`

The errors `SmartAccount.addOwnerValidatorCalls` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

## Getters

### detect

`Since 2.0.0` `Experimental`

Reads whether an address holds a Kernel 3.3 account, and whether Smart Sessions is installed.

**Details**

Recognises Kernel 3.3 by its ERC-1967 implementation, or by its EIP-7702 delegation; any other account is
`unsupported`. Accounts other SDKs created are recognised too.

```ts
export function detect(client: ReadClient, options: detect.Options): Promise<detect.ReturnType>
```

```ts
import { SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { base } from "viem/chains"

const client = createPublicClient({ chain: base, transport: http() })
const detected = await SmartAccount.detect(client, { address: "0x0000000000000000000000000000000000000001" })
if (detected.type === "kernel") console.log(detected.version, detected.sessionsInstalled)
```

#### `detect.Options`

The options of `SmartAccount.detect`.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `address` | `Hex` |  |

#### `detect.ReturnType`

A supported account with its version, an unsupported one with the implementation found, or no code at all.

```ts
export type ReturnType = detect_.Detected
```

#### `detect.ErrorType`

The errors `SmartAccount.detect` can fail with.

```ts
export type ErrorType = ChainError.ChainError
```

### isSessionsInstalled

`Since 2.0.0` `Experimental`

Checks whether Smart Sessions is installed on the account at an address, with SessionHook bound to it to run for its
operations. An undeployed account has none.

```ts
export function isSessionsInstalled(client: ReadClient, options: isSessionsInstalled.Options): Promise<boolean>
```

#### `isSessionsInstalled.Options`

The options of `SmartAccount.isSessionsInstalled`.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `address` | `Hex` |  |

#### `isSessionsInstalled.ErrorType`

The errors `SmartAccount.isSessionsInstalled` can fail with.

```ts
export type ErrorType = ChainError.ChainError
```

### getMultichainStubSignature

`Since 2.0.0` `Experimental`

Returns a stub signature of a multichain signature's shape, to prepare one of `count` user operations that
`signUserOperations` will sign together.

```ts
export function getMultichainStubSignature(account: SmartAccount, options: getMultichainStubSignature.Options): Promise<Hex>
```

#### `getMultichainStubSignature.Options`

How many user operations the multichain signature will cover.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `count` | `number` |  |

#### `getMultichainStubSignature.ErrorType`

The errors `SmartAccount.getMultichainStubSignature` can fail with.

```ts
export type ErrorType = AccountError.AccountError
```

### getOwners

`Since 2.0.0` `Experimental`

Reads who controls the account at an address: each owner validator with its key owners or passkeys and its
threshold. An undeployed account has none on chain yet.

```ts
export function getOwners(client: ReadClient, options: getOwners.Options): Promise<ReadonlyArray<OwnerSet>>
```

```ts
import { SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { base } from "viem/chains"

const client = createPublicClient({ chain: base, transport: http() })
const sets = await SmartAccount.getOwners(client, { address: "0x0000000000000000000000000000000000000001" })
for (const set of sets) {
  console.log(set.type, set.type === "key" ? set.owners : set.passkeys, set.threshold)
}
```

#### `getOwners.Options`

The account's address.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `address` | `Hex` |  |

#### `getOwners.ErrorType`

The errors `SmartAccount.getOwners` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

## Mutations

### installSessions

`Since 2.0.0` `Experimental`

Sends a user operation that installs Smart Sessions on the bundler client's account, and returns its hash.

**Gotchas**

Fails with `AccountError` (`NotSupported`) when the bundler client's account is not one Namera built. Smart
Sessions and SessionHook refuse to install on any account but Kernel 3.3.

```ts
export function installSessions(client: BundlerClient, options?: RunOptions): Promise<Hex>
```

```ts
import { KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { base } from "viem/chains"

const client = createPublicClient({ chain: base, transport: http() })
const owner = privateKeyToAccount("0x0123456789012345678901234567890123456789012345678901234567890123")
const account = await KernelAccount.from({ client, owner, sessions: false })
const bundler = createBundlerClient({ account, client, transport: http("https://bundler.example") })

const hash = await SmartAccount.installSessions(bundler)
```

#### `installSessions.ErrorType`

The errors `SmartAccount.installSessions` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

### installSessionsSync

`Since 2.0.0` `Experimental`

Installs Smart Sessions on the bundler client's account and waits for the user operation, returning its
transaction receipt.

**Gotchas**

Fails with `ChainError` (`Reverted`) when the operation is included but reverts.

```ts
export function installSessionsSync(client: BundlerClient, options?: RunOptions): Promise<TransactionReceipt>
```

#### `installSessionsSync.ErrorType`

The errors `SmartAccount.installSessionsSync` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

### signUserOperations

`Since 2.0.0` `Experimental`

Signs user operations for accounts on several chains with one prompt per signing passkey, and returns each
operation's signature, in order.

**When to use**

Use when one owner action spans chains, such as installing the same grant on Base and Arbitrum: the passkeys sign
once, instead of once per chain.

**Details**

The passkeys sign a Merkle root of the user operation hashes; each signature carries its operation's proof, and
`WebAuthnValidator` checks the operation is a leaf of the signed root. Every account must be one Namera built with
passkey owners, signed by the same passkeys.

**Gotchas**

A multichain signature is longer than a single-chain one. Prepare each operation with
`getMultichainStubSignature` as its `signature`, so the gas estimate covers the proof, then send it with the
returned signature.

```ts
export function signUserOperations(options: signUserOperations.Options): Promise<ReadonlyArray<Hex>>
```

```ts
import { KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, zeroAddress } from "viem"
import { createBundlerClient, toWebAuthnAccount } from "viem/account-abstraction"
import { arbitrum, base } from "viem/chains"

declare const credential: { id: string; publicKey: `0x${string}` }
const passkey = toWebAuthnAccount({ credential })
const calls = [{ to: zeroAddress, value: 0n }]

const chains = await Promise.all([base, arbitrum].map(async (chain) => {
  const client = createPublicClient({ chain, transport: http() })
  const account = await KernelAccount.from({ client, owner: passkey })
  const bundler = createBundlerClient({ account, client, transport: http(`https://bundler.example/${chain.id}`) })
  const signature = await SmartAccount.getMultichainStubSignature(account, { count: 2 })
  const userOperation = await bundler.prepareUserOperation({ calls, signature })
  return { account, bundler, userOperation }
}))

const signatures = await SmartAccount.signUserOperations({ userOperations: chains })
await Promise.all(chains.map(({ bundler, userOperation }, i) =>
  bundler.sendUserOperation({ ...userOperation, signature: signatures[i]! })
))
```

#### `signUserOperations.Options`

The user operations to sign, each with the account it is for.

Extends `RunOptions`.

| Name | Type | Description |
| --- | --- | --- |
| `userOperations` | `ReadonlyArray<{ readonly account: SmartAccount readonly userOperation: UserOperation }>` |  |

#### `signUserOperations.ErrorType`

The errors `SmartAccount.signUserOperations` can fail with.

```ts
export type ErrorType = AccountError.AccountError
```

### addOwner

`Since 2.0.0` `Experimental`

Sends a user operation that adds a key or a passkey to the account's owner validator of that kind, from the bundler client's account, and returns its hash.

```ts
export function addOwner(client: BundlerClient, options: addOwnerCalls.Options): Promise<Hex>
```

### addOwnerSync

`Since 2.0.0` `Experimental`

Sends a user operation that adds a key or a passkey to the account's owner validator of that kind, and waits for it, returning its transaction receipt.

**Gotchas**

Fails with `ChainError` (`Reverted`) when the operation is included but reverts.

```ts
export function addOwnerSync(client: BundlerClient, options: addOwnerCalls.Options): Promise<TransactionReceipt>
```

### removeOwner

`Since 2.0.0` `Experimental`

Sends a user operation that removes a key or a passkey from the account, from the bundler client's account, and returns its hash.

```ts
export function removeOwner(client: BundlerClient, options: removeOwnerCalls.Options): Promise<Hex>
```

### removeOwnerSync

`Since 2.0.0` `Experimental`

Sends a user operation that removes a key or a passkey from the account, and waits for it, returning its transaction receipt.

**Gotchas**

Fails with `ChainError` (`Reverted`) when the operation is included but reverts.

```ts
export function removeOwnerSync(client: BundlerClient, options: removeOwnerCalls.Options): Promise<TransactionReceipt>
```

### setThreshold

`Since 2.0.0` `Experimental`

Sends a user operation that sets how many of the account's keys or passkeys must sign, from the bundler client's account, and returns its hash.

```ts
export function setThreshold(client: BundlerClient, options: setThresholdCalls.Options): Promise<Hex>
```

### setThresholdSync

`Since 2.0.0` `Experimental`

Sends a user operation that sets how many of the account's keys or passkeys must sign, and waits for it, returning its transaction receipt.

**Gotchas**

Fails with `ChainError` (`Reverted`) when the operation is included but reverts.

```ts
export function setThresholdSync(client: BundlerClient, options: setThresholdCalls.Options): Promise<TransactionReceipt>
```

### replaceOwner

`Since 2.0.0` `Experimental`

Sends a user operation that replaces an owner with another of the same kind, in one operation, from the bundler client's account, and returns its hash.

```ts
export function replaceOwner(client: BundlerClient, options: replaceOwnerCalls.Options): Promise<Hex>
```

### replaceOwnerSync

`Since 2.0.0` `Experimental`

Sends a user operation that replaces an owner with another of the same kind, in one operation, and waits for it, returning its transaction receipt.

**Gotchas**

Fails with `ChainError` (`Reverted`) when the operation is included but reverts.

```ts
export function replaceOwnerSync(client: BundlerClient, options: replaceOwnerCalls.Options): Promise<TransactionReceipt>
```

### addOwnerValidator

`Since 2.0.0` `Experimental`

Sends a user operation that gives the account a second kind of owner: passkeys on an account owned by a key, or a key on one owned by passkeys, from the bundler client's account, and returns its hash.

```ts
export function addOwnerValidator(client: BundlerClient, options: addOwnerValidatorCalls.Options): Promise<Hex>
```

### addOwnerValidatorSync

`Since 2.0.0` `Experimental`

Sends a user operation that gives the account a second kind of owner: passkeys on an account owned by a key, or a key on one owned by passkeys, and waits for it, returning its transaction receipt.

**Gotchas**

Fails with `ChainError` (`Reverted`) when the operation is included but reverts.

```ts
export function addOwnerValidatorSync(client: BundlerClient, options: addOwnerValidatorCalls.Options): Promise<TransactionReceipt>
```
