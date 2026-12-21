# Supported chains

The chains Namera's session contracts are deployed on today, from Base, Arbitrum and Polygon to Arc and Tempo, what differs on Arc and Tempo, and how to check.

A **supported chain** is one where Namera's session contracts are deployed, so a grant can be enabled and an agent can
act there.

Namera v2 is deployed on eighteen chains. Namera's twelve contracts, from Smart Sessions to the policies,
are at the same address on each, so a session compiles the same way everywhere.

## Deployed

| Chain             | Chain ID   | Network |
| ----------------- | ---------- | ------- |
| Ethereum          | `1`        | Mainnet |
| Base              | `8453`     | Mainnet |
| Arbitrum One      | `42161`    | Mainnet |
| OP Mainnet        | `10`       | Mainnet |
| Polygon           | `137`      | Mainnet |
| Avalanche C-Chain | `43114`    | Mainnet |
| Robinhood Chain   | `4663`     | Mainnet |
| Arc               | `5042`     | Mainnet |
| Tempo             | `4217`     | Mainnet |
| Sepolia           | `11155111` | Testnet |
| Base Sepolia      | `84532`    | Testnet |
| Arbitrum Sepolia  | `421614`   | Testnet |
| OP Sepolia        | `11155420` | Testnet |
| Polygon Amoy      | `80002`    | Testnet |
| Avalanche Fuji    | `43113`    | Testnet |
| Robinhood testnet | `46630`    | Testnet |
| Arc testnet       | `5042002`  | Testnet |
| Tempo testnet     | `42431`    | Testnet |

Smart Sessions is at `0x32651a86C9da0C494f6DE9F0A681c5f083f999f4` on each. Every address, with its deployment
transaction and source commit, is in `@namera-ai/contracts` and on [Deployments](https://namera.ai/docs/contracts/deployments).

Base Sepolia is the network the guides use. The contracts have been audited internally with AI-assisted security
audits. See [Audits and reviews](https://namera.ai/docs/contracts/audits-and-reviews).

## Arc and Tempo

Both pay gas in stablecoins, and the SDK handles their differences when it knows the chain (`Grant.create`, or
`chainId` for `Session.validate` and `Session.describe`):

- **Arc:** native USDC and USDC's ERC-20 at `0x3600000000000000000000000000000000000000` are one balance. Limit it with
  `Policy.spend` on that token, which counts native sends too; `Policy.value` is refused (`NATIVE_IS_TOKEN`). Gas is
  paid in USDC as well, so the account's USDC exposure is its spend limit plus its `Policy.gas` budget. Bundler
  helpers cap the priority fee at 2 gwei.
- **Tempo:** there is no native currency. Only the bundler can pay for operations, at zero fees, so no `Policy.gas` is
  needed and paymasters are refused; `Policy.value` and `Policy.nativeTransfer` are refused
  (`NATIVE_VALUE_UNSUPPORTED`). The SDK sets gas limits itself, since bundler estimates fail there.
  `Policy.erc20Transfer({ memo: true })` also allows TIP-20 `transferWithMemo`, and spend limits count it.

## What else must be on the chain

Namera's contracts are one part. An agent also needs the account and the infrastructure:

- **The account:** Kernel 3.3 on EntryPoint 0.7, deployed through its factory or on an EOA with EIP-7702.
- **A bundler** with an endpoint on the chain. `Bundler.alchemy` knows Alchemy's networks by name, so it covers
  Ethereum, Base, Arbitrum, OP, Polygon, Avalanche, Robinhood, Arc and their testnets. The other helpers take the chain ID.
- **A paymaster**, if you sponsor gas. Circle's USDC paymaster for EntryPoint 0.7 is on Base, Base Sepolia and
  Arbitrum Sepolia.

See [Choose a bundler](./choose-a-bundler.md) and
[Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md).

## Checking a chain

`Compat.matrix()` lists the chains the installed `@namera-ai/contracts` records session contracts for:

```ts
// chains.ts
import { Compat } from "@namera-ai/sdk"

Compat.matrix().account.sessionChains // => [10, 137, 4217, 4663, 5042, 8453, 42161, …]
```

`Compat.check` reports `NOT_ON_CHAIN` for a chain without them, when it checks an agent's account or session. It also
reports a bundler or paymaster with no endpoint Namera knows on the chain.

```ts
// chains.ts
import { Compat, Policy, Session, SessionKey } from "@namera-ai/sdk"
import { parseEther } from "viem"
import { gnosis } from "viem/chains"

const session = Session.from({
  signer: SessionKey.ecdsa("0x70997970C51812dc3A010C7d01b50e0d17dc79C8"),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.nativeTransfer({ to: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

Compat.check({ account: { session }, bundler: "pimlico", chainId: gnosis.id }).problems
// => [{ code: "NOT_ON_CHAIN", message: "Namera's session contracts are not on chain 100" }]
```

The list follows the package version you have installed. A newer `@namera-ai/contracts` can add chains. See
[Check compatibility](./check-compatibility.md).

## Multichain grants

One grant can cover several of these chains: the owner signs once per chain. See
[Multichain grants](./multichain-grants.md).
