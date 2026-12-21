# Use as an EIP-1193 provider

Wrap an AI agent's Namera account in an EIP-1193 provider with Grant.toProvider, and send EIP-5792 batches with wallet_sendCalls from wallet tools.

This guide turns the agent's account into an EIP-1193 provider and sends a batch through a viem wallet client over it.

`Grant.toProvider` wraps the same account `Grant.toAccount` builds. Tools that expect a wallet, such as viem's `custom`
transport and wagmi, then send the agent's operations with the wallet call API of EIP-5792. `Grant.toProvider` is
experimental, so its API can change in a minor release.

## Prerequisites

- A grant and the agent's session key. See [Hand a grant to an agent](./hand-a-grant-to-an-agent.md).
- A bundler helper. See [Choose a bundler](./choose-a-bundler.md).

## Build the provider

Pass the grant, the session key, a client on the chain to act on, and a `Bundler.*` helper's result.

```ts
// provider.ts
import { Bundler, Grant } from "@namera-ai/sdk"
import { createPublicClient, type Hex, http } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })

export const provider = await Grant.toProvider({
  grant: Grant.parse(process.env.GRANT_TOKEN),
  signer: privateKeyToAccount(process.env.SESSION_KEY as Hex),
  client,
  bundler: Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})
```

The provider sends through a bundler client configured by `bundler`, so fees and `Compat.check` run as they do
everywhere else. Pass `paymaster` with a `Paymaster.*` helper's result to sponsor every batch.

It takes `Grant.toAccount`'s `lane` and `check` too. Every batch is checked against the session's policies before the
session key signs.

## Send a batch

Create a viem wallet client with the provider as a `custom` transport, then send calls.

```ts
// send.ts
import { createWalletClient, custom, encodeFunctionData, erc20Abi, type Hex, parseUnits } from "viem"
import { baseSepolia } from "viem/chains"

import { provider } from "./provider.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const [address] = await provider.request({ method: "eth_requestAccounts" }) as Array<Hex>
const wallet = createWalletClient({ account: address, chain: baseSepolia, transport: custom(provider) })

const { id } = await wallet.sendCalls({
  calls: [{
    to: USDC,
    data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("25", 6)] })
  }]
})
const result = await wallet.waitForCallsStatus({ id, timeout: 60_000 })
result.status // => "success"
```

`eth_requestAccounts` answers with the owner's account address, which is where the agent acts.

Each batch is one operation, so its calls are always atomic. `id` is the operation's hash.

Always give `waitForCallsStatus` a timeout. An operation the bundler drops without another one taking its nonce reads
as pending, since no standard bundler method says it was dropped.

## Sponsor one batch

A batch can name an ERC-7677 paymaster service in its `paymasterService` capability. The provider then sponsors that
batch through `Paymaster.erc7677({ url, context })` instead of its own `paymaster`.

```ts
// sponsored.ts
import { createWalletClient, custom, type Hex, parseEther } from "viem"
import { baseSepolia } from "viem/chains"

import { provider } from "./provider.ts"

const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const [address] = await provider.request({ method: "eth_requestAccounts" }) as Array<Hex>
const wallet = createWalletClient({ account: address, chain: baseSepolia, transport: custom(provider) })

const { id } = await wallet.sendCalls({
  calls: [{ to: merchant, value: parseEther("0.0001") }],
  capabilities: { paymasterService: { url: process.env.PAYMASTER_URL as string } }
})
await wallet.waitForCallsStatus({ id, timeout: 60_000 })
```

The grant's session must be made with `sponsored: true`, or Smart Sessions refuses any paymaster. See
[Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md).

## What the provider answers

| Request                                            | Answer                                                                             |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `eth_accounts`, `eth_requestAccounts`              | The owner's account address                                                        |
| `eth_chainId`                                      | The client's chain                                                                 |
| `wallet_getCapabilities`                           | `atomic` supported and `paymasterService` supported, on the client's chain         |
| `wallet_sendCalls` (version 2.0.0)                 | One operation with the batch's calls                                               |
| `wallet_getCallsStatus`                            | 100 pending, 200 confirmed, 400 dropped, 500 reverted                              |
| `eth_signTypedData_v4`                             | An ERC-7739 session signature, where a `Policy.signTypedData` allows it            |
| `wallet_switchEthereumChain`                       | `null` for the client's chain, 4902 for any other                                  |
| Other `eth_`, `net_` and `web3_` reads             | Forwarded to the client's node                                                     |
| `personal_sign`, `eth_sendTransaction`, `eth_sign` | Refused with 4200                                                                  |

The provider is on one chain and one account. It emits `connect` and `accountsChanged` on the first
`eth_requestAccounts`, and never `chainChanged` or `disconnect`.

`personal_sign` is refused because Smart Sessions verifies typed data only. A tool that sends with
`eth_sendTransaction` or signs with `personal_sign` can read through the provider, but can't act.

## Read a refusal

A refusal is an EIP-1193 error with a `code`. A policy or the grant refusing is 4100, before anything is signed. The
node's, bundler's and paymaster's failures are -32603.

For Namera's errors, the provider puts `NameraError.toJSON(error)` in the error's `data`. Read it back with
`NameraError.fromJSON`:

```ts
// refusal.ts
import { NameraError, PolicyViolationError } from "@namera-ai/sdk"
import { BaseError, createWalletClient, custom, type Hex, parseEther } from "viem"
import { baseSepolia } from "viem/chains"

import { provider } from "./provider.ts"

const stranger = "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc"

const [address] = await provider.request({ method: "eth_requestAccounts" }) as Array<Hex>
const wallet = createWalletClient({ account: address, chain: baseSepolia, transport: custom(provider) })

try {
  await wallet.sendCalls({ calls: [{ to: stranger, value: parseEther("1") }] })
} catch (error) {
  if (!(error instanceof BaseError)) throw error
  const refusal = error.walk((cause) => (cause as { data?: unknown }).data !== undefined) as { data: unknown } | null
  if (refusal === null) throw error
  const received = NameraError.fromJSON(refusal.data)
  if (received instanceof PolicyViolationError.PolicyViolationError) {
    console.log(received.reason._tag)
  }
}
```

```txt
CallNotAllowed
```

The output is for a session with no policy that allows calls to `stranger`.

viem keeps the provider's error in its cause chain, so `walk` finds the one with `data`. `fromJSON` rebuilds the same
error class, with every violation.

## Options

| Option      | What it is                                                     |
| ----------- | -------------------------------------------------------------- |
| `grant`     | The grant                                                      |
| `signer`    | The session key's viem account, or its signers for a threshold |
| `client`    | A client on the chain to act on                                |
| `bundler`   | A `Bundler.*` helper's result                                  |
| `paymaster` | A `Paymaster.*` helper's result, for every batch               |
| `lane`      | The nonce lane, 0 by default                                   |
| `check`     | Whether to check policies before signing, `true` by default    |

See the [`Grant` reference](../../reference/grant.md) for the provider's types.

## Troubleshooting

### A batch fails with a nonce error

A batch's nonce is read from the chain, so a batch sent before the last one is included takes the same nonce. Wait for
the last batch's status, or use one provider per lane.

### `wallet_getCallsStatus` refuses with 5730

The id isn't the operation's hash, and this provider didn't send it. An id the request named is known only to the
provider that sent it.

### `wallet_sendCalls` refuses with 5700

The batch asks for a capability the provider doesn't have, and doesn't mark it `optional`.

## Next steps

- [Use with wagmi](./use-with-wagmi.md)
- [Handle errors](./handle-errors.md)
- [Run operations in parallel](./run-operations-in-parallel.md)
