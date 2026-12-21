# Smart accounts

The smart account Namera supports: Kernel 3.3 on ERC-4337 EntryPoint 0.7 with ERC-7579 modules, deployed by factory or EIP-7702, and why only Kernel.

An **account** is the owner's Kernel 3.3 smart account: a smart contract account on EntryPoint 0.7 that runs ERC-7579
modules, Namera's Smart Sessions among them. It is the only account Namera supports.

```mermaid
flowchart TB
  K["Kernel 3.3 account<br/>ERC-7579, EntryPoint 0.7"]
  K --> R["Root validator<br/>the owner: ECDSA key, or passkeys with a threshold"]
  K --> V["Validator<br/>Smart Sessions: session keys and policies"]
  K --> H["Hook<br/>SessionHook: execution policies"]
```

## ERC-7579 modules

Kernel is a modular account. Its behaviour comes from modules it installs: validators decide who may act, and hooks
run around execution. The account picks the validator for each operation from the operation's nonce key.

The owner's validator is the account's root validator: Kernel's ECDSA validator for a key owner, or Namera's
`WebAuthnValidator` for passkey owners. **Smart Sessions** is a second validator, for session keys. Kernel binds
**SessionHook** to it, so a session's execution policies run around its calls. See
[Architecture](https://namera.ai/docs/contracts/architecture).

## EntryPoint 0.7

The account is an ERC-4337 account on EntryPoint 0.7. Every action it takes, the owner's and the agent's, is an
**operation** (a user operation) that a **bundler** submits to the EntryPoint. Because every SDK account is a viem
smart account, viem's bundler client, paymasters and wagmi use it unchanged. See
[Choose a bundler](./choose-a-bundler.md).

## Deployed through the factory

`KernelAccount.from` builds a new account at a counterfactual address, computed offline from the owner, an `index`
(the salt, `0n` by default) and whether to install Smart Sessions. Nothing is on chain yet.

```ts
// account.ts
import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import type { Hex } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
const account = await KernelAccount.from({ client, owner })

console.log(account.namera)
```

```text
{ type: 'kernel', version: '3.3', entryPoint: '0.7', eip7702: false }
```

The account's first operation deploys it through Kernel's factory and, by default, installs Smart Sessions and
SessionHook in the same operation. That first operation can be the agent's: a grant carries the account's
deployment, so the owner never has to send anything. `sessions: false` skips the install, and gives a different
address.

## On an EOA with EIP-7702

`KernelAccount.fromEip7702` turns the owner's own address into a Kernel account. The owner's first operation carries
the EIP-7702 authorization, which delegates the address to Kernel, and installs Smart Sessions. Send that operation before
an agent acts: the agent's operations can't carry the authorization. The address keeps
its history and its balance.

| | Factory | EIP-7702 |
| --- | --- | --- |
| Address | A new, counterfactual address | The owner's own address |
| Owner | A key, a JSON-RPC wallet or passkeys | A local key only |
| Deployed by | The first operation, the agent's or the owner's | The owner's first operation, which carries the authorization |
| Owner can change | Yes | No: the owner is the address's own key |

The EIP-7702 owner must be a local key, because it signs the authorization. Until the delegation is included, the
account can't answer ERC-1271 checks. See [Use an EOA with EIP-7702](./use-an-eoa-with-eip-7702.md).

## Owners

The **owner** is a key or passkey that controls the account. Owners install modules, sign grants, and update and
revoke them. `KernelAccount.from` takes three kinds:

- **A key**: a viem local account or JSON-RPC wallet, checked by Kernel's ECDSA validator. The validator holds one
  key, which `SmartAccount.replaceOwner` rotates.
- **A passkey**: viem's WebAuthn account, checked by Namera's `WebAuthnValidator`, with the P-256 precompile where
  the chain has one.
- **Several passkeys with a threshold**: `{ passkeys, threshold }`, up to 16 passkeys, of which `threshold` sign
  each operation.

A key-owned account can add a passkey validator later with `SmartAccount.addOwnerValidator`. `SmartAccount.getOwners`
reads every owner validator of an account with its owners and threshold. See
[Add a passkey owner](./add-a-passkey-owner.md) and [Manage owners](./manage-owners.md).

## Accounts created elsewhere

`SmartAccount.detect` reads what an address holds: a Kernel account with its version and whether Smart Sessions is
installed, an unsupported account, or nothing. `SmartAccount.fromAddress` connects to a deployed Kernel 3.3 account
that another SDK created, such as ZeroDev's. If Smart Sessions isn't installed, the owner installs it with one
operation. See [Install Smart Sessions](./install-smart-sessions.md).

## Why only Kernel 3.3

Smart Sessions and SessionHook refuse to install on any account but Kernel 3.3: their `onInstall` reverts with
`UnsupportedAccount` unless the account reports `kernel.advanced.v0.3.3`. Their safety depends on three things that
are specific to Kernel 3.3:

- **Its validator-bound hook.** Kernel runs every Smart Sessions operation through SessionHook, which is how
  execution policies see each call.
- **Its ERC-1271 wrapping.** Kernel wraps each hash in its own EIP-712 domain, which binds session signatures to the
  account and the chain.
- **The modules it reports.** Smart Sessions refuses calls to the account's own modules, and relies on Kernel to say
  which are installed.

The contracts were tested against Kernel 3.3's deployed bytecode only. Another account could behave differently in
any of these, and a session that looks safe could allow more than it says. See
[Trust model](https://namera.ai/docs/contracts/trust-model).

## Next steps

- [Create an account](./create-an-account.md): build and deploy an account.
- [Use an EOA with EIP-7702](./use-an-eoa-with-eip-7702.md): keep your address.
- [Session keys](./session-keys.md): the agent's side of the account.
