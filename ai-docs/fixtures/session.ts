import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { type Hex, parseEther, parseUnits } from "viem"
import { privateKeyToAccount } from "viem/accounts"

export const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
export const MERCHANT = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const agentAddress = privateKeyToAccount(process.env["AGENT_KEY"] as Hex).address

export const session = Session.from({
  signer: SessionKey.ecdsa(agentAddress),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [MERCHANT], amount: { lte: parseUnits("25", 6) } }),
    Policy.spend({ token: USDC, amount: parseUnits("100", 6), period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})
