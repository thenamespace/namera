# Use with wagmi

Connect wagmi to an AI agent's Namera account with a small connector over Grant.toProvider, then send EIP-5792 batches with wagmi's sendCalls on Base Sepolia.

This guide adds a wagmi connector for the agent's account and sends a batch with wagmi's `sendCalls`.

The connector wraps `Grant.toProvider`, so wagmi's actions (`sendCalls`, `getCallsStatus`, `signTypedData` and the
reads) go through the agent's account. It isn't a published package: copy it into your app. The SDK's chain tests run
this connector through wagmi. `Grant.toProvider` is experimental, so its API can change in a minor release.

## Prerequisites

- A grant and the agent's session key. See [Hand a grant to an agent](./hand-a-grant-to-an-agent.md).
- A bundler helper. See [Choose a bundler](./choose-a-bundler.md).
- How the provider behaves. See [Use as an EIP-1193 provider](./use-as-an-eip-1193-provider.md).

## Install wagmi

**pnpm**
    ```sh
    pnpm add @wagmi/core
    ```
**npm**
    ```sh
    npm install @wagmi/core
    ```
**yarn**
    ```sh
    yarn add @wagmi/core
    ```
**bun**
    ```sh
    bun add @wagmi/core
    ```

## Add the connector

Copy this file into your app. It is the SDK's
[`examples/wagmiConnector.ts`](https://github.com/thenamespace/namera/blob/main/packages/sdk/examples/wagmiConnector.ts).

```ts
// wagmiConnector.ts
import { Grant } from "@namera-ai/sdk"
import { ChainNotConfiguredError, createConnector } from "@wagmi/core"
import { type Address, getAddress, numberToHex, SwitchChainError } from "viem"

export const namera = (options: Grant.toProvider.Options) => {
  let provider: Promise<Grant.toProvider.Provider> | undefined
  const getProvider = () => (provider ??= Grant.toProvider(options))
  const accounts = async () =>
    ((await (await getProvider()).request({ method: "eth_accounts" })) as ReadonlyArray<Address>).map((address) =>
      getAddress(address)
    )

  return createConnector<Grant.toProvider.Provider>((config) => ({
    id: "namera",
    name: "Namera grant",
    type: "namera",
    async connect(
      { chainId, withCapabilities }: { readonly chainId?: number | undefined; readonly withCapabilities?: boolean } = {}
    ) {
      const connected = await getProvider()
      const addresses = ((await connected.request({ method: "eth_requestAccounts" })) as ReadonlyArray<Address>).map(
        (address) => getAddress(address)
      )
      const current = await this.getChainId()
      if (chainId !== undefined && chainId !== current) await this.switchChain!({ chainId })
      return {
        accounts: (withCapabilities === true
          ? addresses.map((address) => ({ address, capabilities: {} }))
          : addresses) as never,
        chainId: current
      }
    },
    async disconnect() {},
    getAccounts: accounts,
    async getChainId() {
      return Number(await (await getProvider()).request({ method: "eth_chainId" }))
    },
    getProvider,
    // The grant is the authorization: the account reconnects without asking.
    async isAuthorized() {
      return true
    },
    async switchChain({ chainId }) {
      const chain = config.chains.find((entry) => entry.id === chainId)
      if (chain === undefined) throw new SwitchChainError(new ChainNotConfiguredError())
      await (await getProvider()).request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: numberToHex(chainId) }]
      })
      return chain
    },
    onAccountsChanged(addresses) {
      config.emitter.emit("change", { accounts: addresses.map((address) => getAddress(address)) })
    },
    onChainChanged(chainId) {
      config.emitter.emit("change", { chainId: Number(chainId) })
    },
    onDisconnect() {
      config.emitter.emit("disconnect")
    }
  }))
}
```

`namera` takes the same options as `Grant.toProvider`, and builds the provider once, on first use.

`isAuthorized` is always `true`: the grant is the authorization, so wagmi reconnects without asking.

## Configure wagmi and send

Pass the connector to `createConfig`, connect, and use wagmi's actions as with any wallet.

```ts
// wagmi.ts
import { Bundler, Grant } from "@namera-ai/sdk"
import { connect, createConfig, sendCalls, waitForCallsStatus } from "@wagmi/core"
import { createPublicClient, encodeFunctionData, erc20Abi, type Hex, http, parseUnits } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

import { namera } from "./wagmiConnector.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const client = createPublicClient({ chain: baseSepolia, transport: http() })

const config = createConfig({
  chains: [baseSepolia],
  connectors: [
    namera({
      grant: Grant.parse(process.env.GRANT_TOKEN),
      signer: privateKeyToAccount(process.env.SESSION_KEY as Hex),
      client,
      bundler: Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
    })
  ],
  transports: { [baseSepolia.id]: http() }
})

await connect(config, { connector: config.connectors[0]! })

const { id } = await sendCalls(config, {
  calls: [{
    to: USDC,
    data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("25", 6)] })
  }]
})
const status = await waitForCallsStatus(config, { id, timeout: 60_000 })
status.status // => "success"
```

`connect` returns the owner's account address in `accounts`: the agent acts from the owner's account.

Each `sendCalls` batch is one operation, checked against the session's policies before the session key signs.

`signTypedData` works where a `Policy.signTypedData` allows the typed data, once the session is enabled. The agent's
first operation enables it.

## What doesn't work

- **Switching chains.** The provider is on the client's chain only. `switchChain` to another chain fails with 4902.
- **Sending transactions.** wagmi's `sendTransaction` uses `eth_sendTransaction`, which the provider refuses. Use
  `sendCalls`.
- **Signing messages.** `signMessage` uses `personal_sign`, which Smart Sessions doesn't verify. Use typed data.

## Troubleshooting

### `sendCalls` fails with code 4100

A policy or the grant refused the batch before anything was signed. The error's `data` is the Namera error as JSON:
read it with `NameraError.fromJSON`, as in
[Use as an EIP-1193 provider](./use-as-an-eip-1193-provider.md).

### `waitForCallsStatus` never resolves

The bundler dropped the operation without another one taking its nonce, so it reads as pending. Always pass a
`timeout`.

### A second batch fails with a nonce error

A batch's nonce is read from the chain. Wait for the last batch's status before sending the next one, or give each
concurrent sender its own connector with its own `lane`.

## Next steps

- [Use as an EIP-1193 provider](./use-as-an-eip-1193-provider.md)
- [Handle errors](./handle-errors.md)
- [Control what it signs](./control-what-it-signs.md)
