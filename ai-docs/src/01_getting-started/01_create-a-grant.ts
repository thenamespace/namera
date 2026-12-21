/**
 * @title Signing a grant as the owner
 *
 * Runs where the owner's key lives. It builds the owner's account, defines what the agent may do, checks the session
 * and signs the grant. The agent sends only its session key's address; the token is all it gets back.
 */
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
