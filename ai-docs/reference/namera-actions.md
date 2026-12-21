# NameraActions

The optional viem decorator: Namera's network functions under client.namera, bound to the client.

**Details**

`client.extend(nameraActions())` adds one namespace, `namera`, with a `grant` and an `account` bag. Each method
calls the standalone function of the same name with the client as its first argument and holds no state, so the
decorator and the standalone functions are interchangeable. viem's own actions are untouched.

```ts
import { NameraActions } from "@namera-ai/sdk/decorators"
```

## Constructors

### nameraActions

`Since 2.0.0` `Experimental`

Adds Namera's network functions to a viem client, under `client.namera`.

**When to use**

Use when an app passes one viem client around and prefers `client.namera.grant.getStatus({ grant })` to
`Grant.getStatus(client, { grant })`.

**Details**

On a public client, `namera` carries the reads (`grant.getStatus`, `account.detect`, …). On a bundler client (one
with viem's bundler actions, as `createBundlerClient` returns), it also carries the owner operations
(`grant.revoke`, `account.installSessions`, …); the type of a public client has no writes, so calling one is a type
error. `grant.create` and `grant.prepare` forward their options as they are: the account carries its own client.

```ts
export function nameraActions(): <sendUserOperation = undefined>(client: nameraActions.Extendable<sendUserOperation>) => nameraActions.Decorator<sendUserOperation>
```

```ts
import { nameraActions } from "@namera-ai/sdk/decorators"
import { createPublicClient, http } from "viem"
import { base } from "viem/chains"

const client = createPublicClient({ chain: base, transport: http() }).extend(nameraActions())

typeof client.namera.grant.getStatus // => "function"
typeof client.namera.account.detect // => "function"
"revoke" in client.namera.grant // => true
```

#### `nameraActions.Extendable<sendUserOperation>`

The client `extend` passes, as far as the decorator's types read it: whether it has viem's bundler actions
(`sendUserOperation`, as `createBundlerClient` adds them).

| Name | Type | Description |
| --- | --- | --- |
| `request` | `unknown` |  |
| `sendUserOperation?` | `sendUserOperation` |  |

#### `nameraActions.Decorator`

What `nameraActions()` adds to a client: the `namera` namespace, with the owner operations when
`sendUserOperation` (the client's bundler action) is present.

```ts
export type Decorator<sendUserOperation = undefined> = {
  readonly namera: Namera<sendUserOperation>
}
```

#### `nameraActions.Namera<sendUserOperation>`

The `namera` namespace: grant and account functions, with the owner operations only on bundler clients.

| Name | Type | Description |
| --- | --- | --- |
| `grant` | `[ sendUserOperation ] extends [ undefined ] ? GrantActions : GrantWriteActions` |  |
| `account` | `[ sendUserOperation ] extends [ undefined ] ? AccountActions : AccountWriteActions` |  |

#### `nameraActions.GrantActions`

The grant functions every client gets: `Grant.<name>` with the client bound.

| Name | Type | Description |
| --- | --- | --- |
| `create` | `(options: Grant.create.Options) => Promise<Grant.Grant>` |  |
| `prepare` | `(options: Grant.create.Options) => Promise<Grant.Prepared>` |  |
| `verify` | `(grant: Grant.Grant, options?: RunOptions) => Promise<void>` |  |
| `toAccount` | `(options: Grant.toAccount.Options) => Promise<ViemSmartAccount>` |  |
| `check` | `(options: Grant.check.Options) => Promise<Grant.check.Result>` |  |
| `getStatus` | `(options: Grant.getStatus.Options) => Promise<Grant.getStatus.Status>` |  |
| `getRemainingLimit` | `(options: Grant.getRemainingLimit.Options) => Promise<{ readonly remaining: bigint readonly resetsAt?: number \| undefined } \| undefined>` |  |
| `isEnabled` | `(options: Grant.getStatus.Options) => Promise<boolean>` |  |
| `getUsage` | `(options: Grant.getUsage.Options) => Promise<ReadonlyArray<Grant.getUsage.Operation>>` |  |
| `list` | `(options: Grant.list.Options) => Promise<ReadonlyArray<Grant.list.Listed>>` |  |
| `watchStatus` | `(options: Grant.watchStatus.Options) => Grant.watchStatus.Watcher` |  |

#### `nameraActions.GrantWriteActions`

The grant functions a bundler client gets besides the reads: the owner operations.

Extends `GrantActions`.

| Name | Type | Description |
| --- | --- | --- |
| `install` | `(options: Grant.install.Options) => Promise<Hex>` |  |
| `installSync` | `(options: Grant.install.Options) => Promise<{ readonly grant: Grant.Grant readonly receipt: TransactionReceipt }>` |  |
| `revoke` | `(options: Grant.revoke.Options) => Promise<Hex \| undefined>` |  |
| `revokeSync` | `(options: Grant.revoke.Options) => Promise<TransactionReceipt \| undefined>` |  |
| `update` | `(options: Grant.update.Options) => Promise<{ readonly hash: Hex readonly grant: Grant.Grant }>` |  |
| `updateSync` | `(options: Grant.update.Options) => Promise<{ readonly receipt: TransactionReceipt readonly grant: Grant.Grant }>` |  |
| `extend` | `(options: Grant.extend.Options) => Promise<{ readonly hash: Hex readonly grant: Grant.Grant }>` |  |
| `extendSync` | `(options: Grant.extend.Options) => Promise<{ readonly receipt: TransactionReceipt readonly grant: Grant.Grant }>` |  |
| `renew` | `(options: Grant.renew.Options) => Promise<{ readonly hash: Hex readonly grant: Grant.Grant }>` |  |
| `renewSync` | `(options: Grant.renew.Options) => Promise<{ readonly receipt: TransactionReceipt readonly grant: Grant.Grant }>` |  |
| `revokeAll` | `(options?: Grant.revokeAll.Options) => Promise<Hex \| undefined>` |  |
| `revokeAllSync` | `(options?: Grant.revokeAll.Options) => Promise<TransactionReceipt \| undefined>` |  |

#### `nameraActions.AccountActions`

The account functions every client gets: `SmartAccount.<name>` with the client bound.

| Name | Type | Description |
| --- | --- | --- |
| `detect` | `(options: SmartAccount.detect.Options) => Promise<SmartAccount.detect.ReturnType>` |  |
| `isSessionsInstalled` | `(options: SmartAccount.isSessionsInstalled.Options) => Promise<boolean>` |  |
| `getOwners` | `(options: SmartAccount.getOwners.Options) => Promise<ReadonlyArray<SmartAccount.OwnerSet>>` |  |

#### `nameraActions.AccountWriteActions`

The account functions a bundler client gets besides the reads: the owner operations on its account.

Extends `AccountActions`.

| Name | Type | Description |
| --- | --- | --- |
| `installSessions` | `(options?: RunOptions) => Promise<Hex>` |  |
| `installSessionsSync` | `(options?: RunOptions) => Promise<TransactionReceipt>` |  |
| `addOwner` | `(options: SmartAccount.addOwnerCalls.Options) => Promise<Hex>` |  |
| `addOwnerSync` | `(options: SmartAccount.addOwnerCalls.Options) => Promise<TransactionReceipt>` |  |
| `removeOwner` | `(options: SmartAccount.removeOwnerCalls.Options) => Promise<Hex>` |  |
| `removeOwnerSync` | `(options: SmartAccount.removeOwnerCalls.Options) => Promise<TransactionReceipt>` |  |
| `setThreshold` | `(options: SmartAccount.setThresholdCalls.Options) => Promise<Hex>` |  |
| `setThresholdSync` | `(options: SmartAccount.setThresholdCalls.Options) => Promise<TransactionReceipt>` |  |
| `replaceOwner` | `(options: SmartAccount.replaceOwnerCalls.Options) => Promise<Hex>` |  |
| `replaceOwnerSync` | `(options: SmartAccount.replaceOwnerCalls.Options) => Promise<TransactionReceipt>` |  |
| `addOwnerValidator` | `(options: SmartAccount.addOwnerValidatorCalls.Options) => Promise<Hex>` |  |
| `addOwnerValidatorSync` | `(options: SmartAccount.addOwnerValidatorCalls.Options) => Promise<TransactionReceipt>` |  |
