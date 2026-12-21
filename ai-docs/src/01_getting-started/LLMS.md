# Getting started

Install `@namera-ai/sdk` and `viem` in the workspace that runs the owner's app or the agent. Node 22.19 or later runs
the examples directly. The quickstart plays both roles on Base Sepolia: the owner signs a grant with a USDC limit, and
the agent sends its first operation.

## Guides

- [Overview](../../guides/sdk/index.md) Overview of the Namera TypeScript SDK: give an AI agent a session key for a Kernel 3.3 smart account, with policies enforced on chain, in Promise or Effect.
- [Installation](../../guides/sdk/installation.md) Install the Namera SDK, @namera-ai/sdk, with its viem and effect peers, check your runtime and TypeScript settings, and pick the right entry point.
- [Quickstart](../../guides/sdk/quickstart.md) Build a Kernel smart account, define a session with USDC and gas limits, sign a Namera grant and send an AI agent's first ERC-4337 operation on Base Sepolia.
- [How Namera works](../../guides/sdk/how-namera-works.md) How Namera works end to end: the owner signs a grant, an AI agent sends ERC-4337 operations with a session key, and Smart Sessions enforces it on chain.
- [Build with a coding agent](../../guides/sdk/build-with-a-coding-agent.md) Give Claude Code, Codex, Cursor or another coding agent the Namera docs that match your installed SDK: AGENTS.md in the package, the namera skill and llms.txt.

## Signing a grant as the owner

Runs where the owner's key lives. It builds the owner's account, defines what the agent may do, checks the session
and signs the grant. The agent sends only its session key's address; the token is all it gets back.

```ts
import { Grant, KernelAccount, Policy, Session, SessionKey } from "@namera-ai/sdk"
import { createPublicClient, type Hex, http, parseEther, parseUnits } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const MERCHANT = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const owner = privateKeyToAccount(process.env["OWNER_KEY"] as Hex)
const account = await KernelAccount.from({ client, owner })

const session = Session.from({
  signer: SessionKey.ecdsa(process.env["AGENT_ADDRESS"] as Hex),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    // The only call the agent may make: USDC transfers to the merchant, 25 USDC at most each.
    Policy.erc20Transfer({ token: USDC, to: [MERCHANT], amount: { lte: parseUnits("25", 6) } }),
    Policy.spend({ token: USDC, amount: parseUnits("100", 6), period: "day" }),
    Policy.rateLimit({ count: 20, period: "hour" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

const result = Session.validate(session, { account: account.address })
if (result.problems.length > 0) throw new Error(`Invalid session: ${JSON.stringify(result.problems)}`)

const grant = await Grant.create({ account, session })
export const token = Grant.serialize(grant, { format: "token" })
```

## Sending an operation as the agent

Runs on the agent's host, with the grant token and the session key. The SDK checks each operation against the
session's policies before the session key signs, so a refused call never reaches the bundler.

```ts
import { Bundler, Grant, PolicyViolationError } from "@namera-ai/sdk"
import { createPublicClient, erc20Abi, type Hex, http, parseUnits } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const MERCHANT = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const sessionKey = privateKeyToAccount(process.env["AGENT_KEY"] as Hex)
const grant = Grant.parse(process.env["GRANT_TOKEN"] as string)

const agent = await Grant.toAccount(client, { grant, signer: sessionKey })
const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env["PIMLICO_API_KEY"] as string })
})

try {
  const hash = await bundler.sendUserOperation({
    calls: [{ to: USDC, abi: erc20Abi, functionName: "transfer", args: [MERCHANT, parseUnits("10", 6)] }]
  })
  await bundler.waitForUserOperationReceipt({ hash })
} catch (error) {
  // A refusal is an answer, not a crash: report which rule the call broke.
  if (!PolicyViolationError.isPolicyViolationError(error)) throw error
  console.error(error.reason._tag, error.message)
}
```
