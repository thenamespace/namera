# Choose a bundler

Pick an ERC-4337 bundler for a Namera AI agent, such as Pimlico, Alchemy, Candide or ZeroDev, and spread a Bundler helper into viem's createBundlerClient.

This guide sends an agent's operations through a bundler configured by a `Bundler.*` helper on Base Sepolia.

A **bundler** submits the agent's operations to the EntryPoint. Namera has no client of its own: each helper returns
viem configuration (a `transport` and a fee hook) that you spread into viem's `createBundlerClient`. The `Bundler`
module is experimental, so its API can change in a minor release.

## Prerequisites

- A grant and the agent's session key. See [Hand a grant to an agent](./hand-a-grant-to-an-agent.md).
- An API key from the bundler vendor you pick. Candide's public endpoint needs none.

## Build the agent's account

The agent's account is a viem smart account at the owner's account address, signed by the session key. Keep it in
its own file so the other steps can import it.

```ts
// agent.ts
import { Grant } from "@namera-ai/sdk"
import { createPublicClient, type Hex, http } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })
export const grant = Grant.parse(process.env.GRANT_TOKEN)
export const sessionKey = privateKeyToAccount(process.env.SESSION_KEY as Hex)
export const agent = await Grant.toAccount(client, { grant, signer: sessionKey })
```

## Spread a helper into the bundler client

Each helper builds the vendor's endpoint for the client's chain. Pass `client` so the bundler client knows the chain.

```ts
// send.ts
import { Bundler } from "@namera-ai/sdk"
import { encodeFunctionData, erc20Abi, parseUnits } from "viem"
import { createBundlerClient } from "viem/account-abstraction"

import { agent, client } from "./agent.ts"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const merchant = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})

const hash = await bundler.sendUserOperation({
  calls: [{
    to: USDC,
    data: encodeFunctionData({ abi: erc20Abi, functionName: "transfer", args: [merchant, parseUnits("25", 6)] })
  }]
})
const receipt = await bundler.waitForUserOperationReceipt({ hash })
receipt.success // => true
```

The fee hook reads fees from the vendor's own method, because the submitting bundler's prices are the ones it accepts.

The same hook runs `Compat.check` on the account, the bundler and the paymaster before anything is signed. A
combination that can't work fails with `CompatError`. See [Check compatibility](./check-compatibility.md).

API keys never appear in errors. Bundler failures become `BundlerError` with the endpoint's credentials removed.

## Pick a vendor

Every helper serves EntryPoint 0.7, which Namera's accounts use. All five vendors sent owner operations and agent
operations in Namera's live tests on Base Sepolia and Sepolia.

| Helper                                         | Fees from                          | Notes                                                    |
| ---------------------------------------------- | ---------------------------------- | -------------------------------------------------------- |
| `Bundler.pimlico({ apiKey })`                  | `pimlico_getUserOperationGasPrice` | Any chain Pimlico serves                                 |
| `Bundler.alchemy({ apiKey, sponsorship? })`    | `rundler_maxPriorityFeePerGas`     | Ethereum, Base, Arbitrum, OP, Polygon, Avalanche and their testnets |
| `Bundler.candide({ apiKey? })`                 | `voltaire_feesPerGas`              | Public endpoint without a key                            |
| `Bundler.zerodev({ projectId, sponsorship? })` | `zd_getUserOperationGasPrice`      | Any chain ZeroDev serves                                 |
| `Bundler.etherspot({ apiKey })`                | `skandha_getGasPrice`              | Slow inclusion, no EIP-7702                              |
| `Bundler.from({ url })`                        | The node behind the client         | Any other ERC-4337 bundler                               |

Pimlico or Alchemy is a good default. Pimlico's and ZeroDev's paymasters only accept Pimlico's and ZeroDev's bundlers,
so pick the bundler and the paymaster together. See [Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md).

Etherspot includes operations in about 95 seconds, and 132 seconds at worst. Raise `waitForUserOperationReceipt`'s
timeout, and wait for each operation before sending the next one on the same lane.

Etherspot's EntryPoint 0.7 endpoint rejects EIP-7702 authorizations. Send a 7702 account's first operation through
another bundler; once the address is delegated, Etherspot works.

### Any other bundler

`Bundler.from` takes a URL. It uses the bundler's own gas estimates, and fees from the node behind the bundler client,
doubled as viem does.

```ts
// custom.ts
import { Bundler } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

import { agent, client } from "./agent.ts"

const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.from({ url: process.env.BUNDLER_URL as string })
})

Bundler.from({ url: "https://bundler.example" }).vendor // => "custom"
```

Its vendor is `custom`, so `Compat.check` can't tell which bundler it is. Rules that depend on the bundler become
warnings instead of problems.

## Sponsorship by the bundler

Two bundlers can pay for operations themselves, without a paymaster:

- **Alchemy's bundler sponsorship**: `Bundler.alchemy({ apiKey, sponsorship: { policyId } })`, with a Gas Manager
  policy.
- **ZeroDev's UltraRelay**: `Bundler.zerodev({ projectId, sponsorship: "ultra-relay" })`.

```ts
// sponsored.ts
import { Bundler } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

import { agent, client } from "./agent.ts"

const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.alchemy({
    apiKey: process.env.ALCHEMY_API_KEY as string,
    sponsorship: { policyId: process.env.ALCHEMY_POLICY_ID as string }
  })
})
```

The operation is sent with zero fees and no paymaster. Don't add a `paymaster` as well: `Compat.check` refuses it
with `SPONSORSHIP_BUNDLER_BOUND`.

An operation with a `maxFeePerGas` of 0 counts nothing against the session's `Policy.gas` budget.

## Options

Every helper takes these settings besides the vendor's credentials:

| Option   | Default | What it does                                                                                    |
| -------- | ------- | ----------------------------------------------------------------------------------------------- |
| `strict` | `true`  | Refuse combinations `Compat.check` finds problems with, with `CompatError`, before signing      |
| `http`   |         | viem's HTTP transport options for the vendor's endpoint, such as `timeout` and `retryCount`     |

`strict: false` sends a combination Namera knows fails. Use it only when you have tested the combination yourself.

See the [`Bundler` reference](../../reference/bundler.md) for every helper's options.

## Troubleshooting

### `CompatError` with `NOT_ON_CHAIN`

The vendor has no endpoint Namera knows on the client's chain, or the bundler client names no chain. Pass `client` to
`createBundlerClient`, or use `Bundler.from` with the vendor's URL for that chain.

### `CompatError` with `PAYMASTER_BUNDLER_BOUND`

The paymaster refuses this bundler. Send through a bundler the paymaster accepts; `reason.problems` names it.

### `BundlerError` with `Rejected`

The bundler refused the operation with an EntryPoint code in `reason.aa`, and `hint` says what it most often means.
`AA21` means the account can't pay for gas: fund it, or use a paymaster.

### `BundlerError` with `Unsupported`

The bundler doesn't serve a JSON-RPC method Namera or viem called. Use the vendor's helper instead of `Bundler.from`,
since the helpers call each vendor's own fee method.

### `BundlerError` with `Dropped`

The bundler accepted the operation and didn't include it in time. It may still be included: on Etherspot, raise the
receipt timeout before sending again on the same nonce.

## Next steps

- [Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md)
- [Check compatibility](./check-compatibility.md)
- [Handle errors](./handle-errors.md)
