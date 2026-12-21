# KernelAccount

ZeroDev's Kernel 3.3 as a viem smart account, owned by one key with the ECDSA validator as root or by passkeys with Namera's WebAuthnValidator as root, and as an EIP-7702 delegation of the owner's own address.

```ts
import { KernelAccount } from "@namera-ai/sdk"
```

## Models

### KernelAccount

`Since 2.0.0` `Experimental`

A Kernel account built by Namera.

```ts
export type KernelAccount = SmartAccount.SmartAccount<"kernel">
```

## Constructors

### from

`Since 2.0.0` `Experimental`

Builds a Kernel account for an owner, at its counterfactual address unless `address` is given.

**Details**

The address is computed offline from the owner, `index` and `sessions`; the factory deploys it in the first user
operation. With `sessions` (the default) that deployment also installs Smart Sessions as a validator for
`execute`, with SessionHook bound to it to run sessions' execution policies, so an agent's first operation needs no
separate owner transaction. Kernel then runs every Smart Sessions operation through `executeUserOp`.

```ts
export function from(options: from.Options): Promise<from.ReturnType>
```

```ts
import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http, zeroAddress } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { base } from "viem/chains"

const client = createPublicClient({ chain: base, transport: http() })
const owner = privateKeyToAccount("0x0123456789012345678901234567890123456789012345678901234567890123")
const account = await KernelAccount.from({ client, owner })

const bundler = createBundlerClient({ account, client, transport: http("https://bundler.example") })
await bundler.sendUserOperation({ calls: [{ to: zeroAddress, value: 1n }] })
```

#### `from.Options`

The client (with a chain), the owner (a local key, a JSON-RPC wallet, a passkey: viem's WebAuthn account, or
`{ passkeys, threshold }` for up to 16 passkeys of which `threshold` sign), and optionally the `version`
(`"3.3"`), `index` (the counterfactual salt, `0n`), an existing `address`, and `sessions` (install Smart Sessions
at deploy, `true`). Passkeys verify through Namera's `WebAuthnValidator`, with the P-256 precompile where the
chain has one.

Extends `internal.FromOptions, RunOptions`.

```ts
export interface Options extends internal.FromOptions, RunOptions {
}
```

#### `from.ReturnType`

What `KernelAccount.from` resolves to.

```ts
export type ReturnType = KernelAccount
```

#### `from.ErrorType`

The errors `KernelAccount.from` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```

### fromEip7702

`Since 2.0.0` `Experimental`

Builds a Kernel account on the owner's own address through EIP-7702: the first user operation carries the
authorization that delegates the address to Kernel.

**Details**

With `sessions` (the default) the first user operation also installs Smart Sessions.

**Gotchas**

The owner must be a local key, which signs the authorization. Before the delegation is included, the account
cannot answer ERC-1271 checks.

```ts
export function fromEip7702(options: fromEip7702.Options): Promise<fromEip7702.ReturnType>
```

#### `fromEip7702.Options`

The client (with a chain), the owner's local key, and optionally the `version` and `sessions`.

Extends `internal.FromEip7702Options, RunOptions`.

```ts
export interface Options extends internal.FromEip7702Options, RunOptions {
}
```

#### `fromEip7702.ReturnType`

What `KernelAccount.fromEip7702` resolves to.

```ts
export type ReturnType = KernelAccount
```

#### `fromEip7702.ErrorType`

The errors `KernelAccount.fromEip7702` can fail with.

```ts
export type ErrorType = AccountError.AccountError | ChainError.ChainError
```
