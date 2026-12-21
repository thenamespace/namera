/**
 * @title Signing a grant as the owner
 *
 * Runs where the owner's key lives. It builds the owner's account, defines what the agent may do, checks the session
 * and signs the grant. The agent sends only its session key's address; the token is all it gets back. Size the daily
 * gas budget for the chain's fees: 0.01 ETH covers hundreds of operations on Base. Run the file to sign a grant on Base
 * Sepolia.
 */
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
