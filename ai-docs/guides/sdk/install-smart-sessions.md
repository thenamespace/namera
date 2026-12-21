# Install Smart Sessions

Check whether a Kernel smart account has the ERC-7579 Smart Sessions module with SmartAccount.isSessionsInstalled, and install it with SessionHook.

This guide checks an account for Smart Sessions and installs it, so the account can accept grants.

`SmartAccount.isSessionsInstalled`, `installSessions` and `installSessionsCalls` are `@stability experimental`.

## Prerequisites

- A Kernel 3.3 account and its owner. See [Create an account](./create-an-account.md).
- A bundler. See [Choose a bundler](./choose-a-bundler.md).

## What gets installed

**Smart Sessions** is the validator that checks a session key's operations against its session. The SDK installs it
with **SessionHook** bound to it, which runs sessions' execution policies around every operation Smart Sessions
validates.

An agent's operations go through Smart Sessions, so an account needs it before any grant can be used. Install it once
per account, on each chain.

## When the SDK installs it for you

| How the account was made                              | Smart Sessions                                 |
| ----------------------------------------------------- | ---------------------------------------------- |
| `KernelAccount.from`                                  | Installed in the deploying operation           |
| `KernelAccount.fromEip7702`                           | Installed in the first operation               |
| Either one with `sessions: false`                     | Not installed: install it yourself             |
| Created elsewhere, connected with `SmartAccount.fromAddress` | Not installed unless someone installed it |

For a new account you have nothing to do. The first operation installs Smart Sessions, whether the owner or the agent
sends it.

You install it yourself in two cases: an account built with `sessions: false`, and an account another SDK created, such
as with ZeroDev's SDK.

## Check the account

```ts
// check.ts
import { SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })

const installed = await SmartAccount.isSessionsInstalled(client, { address: process.env.ACCOUNT_ADDRESS as Hex })

installed // => false
```

`SmartAccount.isSessionsInstalled` is `true` only when Smart Sessions is installed and SessionHook is bound to it. An
undeployed account returns `false`.

`SmartAccount.detect` returns the same answer as `sessionsInstalled`, along with the account's type and version.

## Install it

```ts
// install.ts
import { Bundler, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, http, type Hex } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)

const account = await SmartAccount.fromAddress({ client, address: process.env.ACCOUNT_ADDRESS as Hex, owner })
const bundler = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const receipt = await SmartAccount.installSessionsSync(bundler)

receipt.status // => "success"
await SmartAccount.isSessionsInstalled(client, { address: account.address }) // => true
```

The owner signs one operation that installs Smart Sessions and binds SessionHook. `installSessionsSync` waits for it
and returns the transaction receipt.

`installSessions` sends the same operation and returns its hash without waiting. `installSessionsSync` fails with
`ChainError` (`Reverted`) when the operation is included but reverts.

## Or batch it with other calls

`SmartAccount.installSessionsCalls` returns the calls without sending them. Put them in an operation with other calls,
such as the account's first transfer.

```ts
// batch.ts
import { Bundler, KernelAccount, SmartAccount } from "@namera-ai/sdk"
import { createPublicClient, encodeFunctionData, erc20Abi, http, type Hex, parseUnits } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env.OWNER_KEY as Hex)
const account = await KernelAccount.from({ client, owner, sessions: false })

const bundler = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const hash = await bundler.sendUserOperation({
  calls: [
    ...SmartAccount.installSessionsCalls(account),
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

`installSessionsCalls` reads nothing from the chain, so it works on an undeployed account too. Here the account deploys,
installs Smart Sessions and pays 25 USDC in one operation.

Add the calls only to an account that doesn't have Smart Sessions yet. Check with `isSessionsInstalled` first.

## Troubleshooting

### `AccountError` (`NotSupported`) with "the bundler client has no Namera account"

`installSessions` needs a bundler client whose account the SDK built. Build it with `KernelAccount.from` or
`SmartAccount.fromAddress`.

### `AccountError` (`NotSupported`) from `fromAddress`

The address holds no account, or an account other than Kernel 3.3. Smart Sessions and SessionHook install only on Kernel
3.3.

### `ChainError` (`Reverted`)

The install operation was included but reverted. The error's message names the operation hash. Check with
`isSessionsInstalled` whether the account already has Smart Sessions.

## Next steps

- [Create a session key](./create-a-session-key.md)
- [Define a session](./define-a-session.md)
- [Create a grant](./create-a-grant.md)
