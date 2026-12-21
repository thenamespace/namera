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
and signs the grant. The agent sends only its session key's address; the token is all it gets back. Size the daily
gas budget for the chain's fees: 0.01 ETH covers hundreds of operations on Base. Run the file to sign a grant on Base
Sepolia.

```ts
import { Grant, KernelAccount, Policy, Session, SessionKey } from "@namera-ai/sdk"
import {
  type Address,
  type Chain,
  type Client,
  createPublicClient,
  type Hex,
  http,
  type LocalAccount,
  parseEther,
  parseUnits,
  type Transport
} from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const createGrant = async (options: {
  readonly client: Client<Transport, Chain, LocalAccount | undefined>
  readonly owner: LocalAccount
  readonly agent: Address
  readonly usdc: Address
  readonly merchant: Address
  readonly gasPerDay: bigint
}) => {
  const account = await KernelAccount.from({ client: options.client, owner: options.owner })
  const session = Session.from({
    signer: SessionKey.ecdsa(options.agent),
    validUntil: Session.expiresIn({ days: 7 }),
    policies: [
      // The only call the agent may make: USDC transfers to the merchant, 25 USDC at most each.
      Policy.erc20Transfer({ token: options.usdc, to: [options.merchant], amount: { lte: parseUnits("25", 6) } }),
      Policy.spend({ token: options.usdc, amount: parseUnits("100", 6), period: "day" }),
      Policy.rateLimit({ count: 20, period: "hour" }),
      Policy.gas({ maxCost: options.gasPerDay, period: "day" })
    ]
  })

  const { problems } = Session.validate(session, { account: account.address })
  if (problems.length > 0) throw new Error(`Invalid session: ${problems.map((problem) => problem.code).join(", ")}`)

  const grant = await Grant.create({ account, session })
  return { account: account.address, token: Grant.serialize(grant, { format: "token" }) }
}

if (import.meta.main) {
  const { token } = await createGrant({
    client: createPublicClient({ chain: baseSepolia, transport: http() }),
    owner: privateKeyToAccount(process.env["OWNER_KEY"] as Hex),
    agent: process.env["AGENT_ADDRESS"] as Address,
    usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
    merchant: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
    gasPerDay: parseEther("0.01")
  })
  console.log(token)
}
```

## Sending an operation as the agent

Runs on the agent's host, with the grant token and the session key. The SDK checks each operation against the
session's policies before the session key signs, so a refused call never reaches the bundler. A refusal is an
answer to report, not a crash. Run the file to pay 10 USDC on Base Sepolia through Pimlico.

```ts
import { Bundler, Grant, PolicyViolationError } from "@namera-ai/sdk"
import {
  type Address,
  type Chain,
  type Client,
  createPublicClient,
  erc20Abi,
  type Hex,
  http,
  type LocalAccount,
  parseUnits,
  type Transport
} from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const pay = async (options: {
  readonly client: Client<Transport, Chain, LocalAccount | undefined>
  readonly bundler: Bundler.Bundler
  readonly token: string
  readonly sessionKey: LocalAccount
  readonly usdc: Address
  readonly to: Address
  readonly amount: bigint
}) => {
  const grant = Grant.parse(options.token)
  const agent = await Grant.toAccount(options.client, { grant, signer: options.sessionKey })
  const bundler = createBundlerClient({ account: agent, client: options.client, ...options.bundler })

  try {
    const hash = await bundler.sendUserOperation({
      calls: [{ to: options.usdc, abi: erc20Abi, functionName: "transfer", args: [options.to, options.amount] }]
    })
    const receipt = await bundler.waitForUserOperationReceipt({ hash })
    return { sent: receipt.success } as const
  } catch (error) {
    if (!PolicyViolationError.isPolicyViolationError(error)) throw error
    return { refused: error.reason._tag, message: error.message } as const
  }
}

if (import.meta.main) {
  const result = await pay({
    client: createPublicClient({ chain: baseSepolia, transport: http() }),
    bundler: Bundler.pimlico({ apiKey: process.env["PIMLICO_API_KEY"] as string }),
    token: process.env["GRANT_TOKEN"] as string,
    sessionKey: privateKeyToAccount(process.env["AGENT_KEY"] as Hex),
    usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
    to: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
    amount: parseUnits("10", 6)
  })
  console.log(result)
}
```
