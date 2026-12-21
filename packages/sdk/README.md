# @namera-ai/sdk

Session keys with on-chain policies for AI agents, on Kernel 3.3 smart accounts, built on viem.

The owner signs a session once, off chain: which calls an agent's key may make, how much it may spend, how often, and
how much gas it may use. The account's contracts check every operation against it, and the owner revokes it with one
signature. Works with Kernel 3.3 on EntryPoint 0.7, deployed through its factory or on an EOA with EIP-7702.

> **Version 2 is a rewrite**, not compatible with 1.x. Its contracts have been audited internally
> with AI-assisted security audits, plus fuzzing, invariant tests and symbolic proofs. Report vulnerabilities as
> [`SECURITY.md`](../../SECURITY.md) describes.

## Install

```sh
pnpm add @namera-ai/sdk viem
```

`viem` and `effect` are peer dependencies. pnpm, npm and bun install `effect` for you; with Yarn, add it too
(`yarn add @namera-ai/sdk viem effect`). Optional peers: `@napi-rs/keyring` for the
OS keychain key store, `@effect/opentelemetry` and `@opentelemetry/api` for `@namera-ai/sdk/otel`. See
[Installation](https://namera.ai/docs/sdk/installation).

## For coding agents

The package ships its docs for coding agents: `AGENTS.md` (also `CLAUDE.md`) and `ai-docs/`, with every guide, the API
reference and examples for this version. Point your agent at `node_modules/@namera-ai/sdk/AGENTS.md`, or install the
skill:

```sh
npx skills add thenamespace/namera
```

## Quickstart

The owner defines a session for the agent's key and signs a grant. The agent turns the grant into a viem smart account
at the owner's address and sends operations the session allows.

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

The SDK checks each operation against the session before the session key signs, and the contracts on chain refuse
anything outside it. The [quickstart](https://namera.ai/docs/sdk/quickstart) runs this step by step on Base Sepolia.

## Concepts

- **Account:** a Kernel 3.3 smart account, `KernelAccount.from` or `KernelAccount.fromEip7702`, with a key, passkey or
  post-quantum leanSPHINCS owner. [Smart accounts](https://namera.ai/docs/sdk/smart-accounts),
  [Use a post-quantum owner](https://namera.ai/docs/sdk/use-a-post-quantum-owner)
- **Session key:** the agent's key, held in a `Keystore` (memory, encrypted JSON, files, OS keychain or WebCrypto).
  [Session keys](https://namera.ai/docs/sdk/session-keys)
- **Session and policies:** the key, a validity window and `Policy.*` limits: allowed calls, argument checks, spend,
  native value, rate and gas limits, signatures. Deny by default.
  [Sessions and policies](https://namera.ai/docs/sdk/sessions-and-policies),
  [policy registry](https://namera.ai/policies)
- **Grant:** the session bound to the account by the owner's signature, serialized as a token for the agent. Its
  first operation enables it on chain. [Grants](https://namera.ai/docs/sdk/grants)
- **Lifecycle:** `Grant.getStatus` reads usage and remaining limits; `Grant.revoke` ends it.
  [Grant lifecycle](https://namera.ai/docs/sdk/grant-lifecycle), [Revoke a grant](https://namera.ai/docs/sdk/revoke-a-grant)
- **Infrastructure:** `Bundler.*` and `Paymaster.*` presets for common vendors, and `Compat.check` to refuse a
  combination that can't work before signing. [Choose a bundler](https://namera.ai/docs/sdk/choose-a-bundler)

## Entry points

| Entry point                 | What it exports                                                     |
| --------------------------- | ------------------------------------------------------------------- |
| `@namera-ai/sdk`            | The Promise API: `Session`, `Policy`, `Grant`, accounts, keys, ...  |
| `@namera-ai/sdk/effect`     | The same modules and names, returning an `Effect` with typed errors |
| `@namera-ai/sdk/node`       | File and OS keychain key stores (Node, Bun, Deno)                   |
| `@namera-ai/sdk/browser`    | WebCrypto key store (browsers)                                      |
| `@namera-ai/sdk/decorators` | `nameraActions()`, the optional viem client decorator               |
| `@namera-ai/sdk/otel`       | `Otel`, the optional OpenTelemetry bridge                           |

The Effect API mirrors the Promise API module for module, with tagged errors and services such as
`Keystore.CurrentKeystore`. See [The Effect API](https://namera.ai/docs/sdk/the-effect-api).

## Supported

- **Account:** Kernel 3.3 on EntryPoint 0.7 only.
- **Chains:** Ethereum, Base, Arbitrum One, OP Mainnet, Polygon, Avalanche, Robinhood Chain, Arc and Tempo, and their testnets. See
  [Supported chains](https://namera.ai/docs/sdk/supported-chains).
- **Runtimes:** Node 22.19 and later, Bun, Deno, Cloudflare Workers and browsers.

## Links

- [Documentation](https://namera.ai/docs/sdk)
- [API reference](https://namera.ai/docs/reference)
- [Security checklist](https://namera.ai/docs/sdk/security-checklist)
- [`@namera-ai/contracts`](https://www.npmjs.com/package/@namera-ai/contracts): ABIs and deployment addresses
- [Changelog](./CHANGELOG.md)

## License

[Apache-2.0](./LICENSE)
