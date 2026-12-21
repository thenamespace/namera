/**
 * @title Reviewing a session before the owner signs
 *
 * `Session.validate` returns problems (the session can't be granted) and warnings (it can, but something looks risky,
 * such as an unconditioned recipient). `Session.describe` turns the session into sentences for the owner to read.
 */
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { type Hex, parseEther, parseUnits } from "viem"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"

const session = Session.from({
  signer: SessionKey.ecdsa(process.env["AGENT_ADDRESS"] as Hex),
  validUntil: Session.expiresIn({ hours: 12 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, amount: { lte: parseUnits("5", 6) } }),
    Policy.gas({ maxCost: parseEther("0.005"), period: "lifetime" })
  ]
})

const { problems, warnings } = Session.validate(session)
// This session has no `to` list, so the agent could pay anyone: expect a warning about the recipient.
for (const warning of warnings) console.warn(warning.code)
if (problems.length > 0) throw new Error("The session can't be granted")

const lines = Session.describe(session, { tokens: { [USDC]: { symbol: "USDC", decimals: 6 } } })
console.log(lines.join("\n"))
