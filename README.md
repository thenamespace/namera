# Namera

[![npm](https://img.shields.io/npm/v/@namera-ai/sdk/rc?label=%40namera-ai%2Fsdk)](https://www.npmjs.com/package/@namera-ai/sdk)
[![CI](https://github.com/thenamespace/namera/actions/workflows/ci.yml/badge.svg)](https://github.com/thenamespace/namera/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](./LICENSE)

The permission layer for wallets: give an AI agent a session key that can only do what you signed, enforced on chain.

> **Unaudited release candidate.** Namera v2 (`2.0.0-rc`, npm tag `rc`) has had internal security reviews only, no
> external audit, and there is no bug bounty. Use small amounts. See [SECURITY.md](./SECURITY.md).

## Why

An agent that holds a private key can do anything the key can. Namera gives it a session key instead. The owner signs
a session once, off chain: which calls the agent may make, how much it may spend, how often, how much gas it may use,
and until when. The account's contracts check every operation against those policies, so a compromised or confused
agent can't go past them. The owner revokes the session with one signature.

Namera runs on Kernel 3.3 smart accounts (EntryPoint 0.7), deployed through Kernel's factory or on an existing EOA with
EIP-7702.

## Quickstart

```sh
pnpm add @namera-ai/sdk@rc viem effect
```

```ts
import { Bundler, Grant, KernelAccount, Policy, Session, SessionKey } from "@namera-ai/sdk"
import { createPublicClient, erc20Abi, http, parseEther, parseUnits } from "viem"
import type { Hex } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const MERCHANT = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"
const client = createPublicClient({ chain: baseSepolia, transport: http() })
const agentKey = privateKeyToAccount(process.env.AGENT_KEY as Hex)

// The owner: a Kernel account, a session for the agent's key, and one signature.
const account = await KernelAccount.from({ client, owner: privateKeyToAccount(process.env.OWNER_KEY as Hex) })
const session = Session.from({
  signer: SessionKey.ecdsa(agentKey.address),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [MERCHANT], amount: { lte: parseUnits("25", 6) } }),
    Policy.spend({ token: USDC, amount: parseUnits("100", 6), period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})
const grant = await Grant.create({ account, session })

// The agent: acts from the owner's account, within the session.
const agent = await Grant.toAccount(client, { grant, signer: agentKey })
const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env.PIMLICO_API_KEY as string })
})
await bundler.sendUserOperation({
  calls: [{ to: USDC, abi: erc20Abi, functionName: "transfer", args: [MERCHANT, parseUnits("10", 6)] }]
})
```

The [quickstart](https://namera.ai/docs/sdk/quickstart) walks through it step by step, with the grant handed to the
agent as a token and a refused call.

## Packages

| Package                                        | What it is                                                                     | Distribution |
| ---------------------------------------------- | ------------------------------------------------------------------------------ | ------------ |
| [`@namera-ai/sdk`](./packages/sdk)             | Session keys, policies and grants for agents, built on viem (Promise + Effect) | npm          |
| [`@namera-ai/contracts`](./packages/contracts) | ABIs and deployment addresses of Namera's contracts                            | npm          |
| [`@namera-ai/contracts-sol`](./contracts)      | The Solidity contracts: Smart Sessions, session validators, policies (Foundry) | private      |
| [`@namera-ai/devnet`](./packages/devnet)       | Local devnet for tests: anvil and alto with EntryPoint 0.7, Kernel and Namera  | private      |
| [`@namera-ai/ui`](./packages/ui)               | Namera's design system                                                         | private      |
| [`@namera-ai/uikit`](./apps/uikit)             | Live showcase of `@namera-ai/ui`                                               | private      |
| [`@namera-ai/web`](./apps/web)                 | namera.ai: landing page, docs, policy registry, ecosystem and blog             | private      |

`latest` on npm is still Namera v1 (`@namera-ai/sdk` 1.x), a separate, incompatible codebase. Install v2 with the `rc`
tag.

## Links

- [Documentation](https://namera.ai/docs)
- [Policy registry](https://namera.ai/policies)
- [Ecosystem](https://namera.ai/ecosystem)
- [Blog](https://namera.ai/blog)
- [Supported chains](https://namera.ai/docs/sdk/supported-chains): Base, plus Sepolia, Base Sepolia, Arbitrum Sepolia
  and OP Sepolia
- [Contract deployments](https://namera.ai/docs/contracts/deployments)

## Repository layout

```text
contracts/          Solidity contracts (Foundry)
packages/sdk/       @namera-ai/sdk
packages/contracts/ @namera-ai/contracts, generated from contracts/
packages/devnet/    @namera-ai/devnet, the local chain the tests run on
packages/ui/        @namera-ai/ui, the design system
apps/web/           namera.ai
apps/uikit/         the design system showcase
scripts/            repository tooling, one Effect CLI (node scripts/bin.ts <command>)
.changeset/         pending release notes
```

## Development

Requires Node.js 26 (pinned in `.node-version`), pnpm 12 and [Foundry](https://getfoundry.sh) 1.9. Install Foundry
first: `pnpm install` installs the contracts' Soldeer dependencies, and the devnet runs anvil.

```sh
pnpm install        # dependencies, Git hooks, TypeScript 7 with the Effect language service
pnpm check          # everything CI runs; run it before every push
```

| Command               | What it does                                      |
| --------------------- | ------------------------------------------------- |
| `pnpm typecheck`      | Type-check everything                             |
| `pnpm lint`           | oxlint, then `forge fmt --check` and `forge lint` |
| `pnpm format`         | Format with dprint                                |
| `pnpm test`           | Run the Vitest projects once                      |
| `pnpm test:contracts` | Run the Foundry tests                             |
| `pnpm build`          | Build every package                               |
| `pnpm changeset`      | Record a change to a published package            |

[AGENTS.md](./AGENTS.md) lists every command and the repository's rules. [CONTRIBUTING.md](./CONTRIBUTING.md) covers
the workflow.

## Security

Namera v2 is unaudited. Report vulnerabilities privately, as [SECURITY.md](./SECURITY.md) describes, never in a public
issue.

## License

[Apache-2.0](./LICENSE). Some contract files derive from MIT-licensed code; see the contracts'
[third-party notices](./contracts/README.md#third-party-notices).
