/**
 * @title Reviewing a session before the owner signs
 *
 * `Session.validate` returns problems (the session can't be granted) and warnings (it can, but something looks risky,
 * such as an unconditioned recipient). `Session.describe` turns the session into sentences for the owner to read.
 */
import { Policy, Session, SessionKey } from "@namera-ai/sdk"
import { type Address, parseEther, parseUnits } from "viem"

export const review = (options: { readonly agent: Address; readonly usdc: Address }) => {
  const session = Session.from({
    signer: SessionKey.ecdsa(options.agent),
    validUntil: Session.expiresIn({ hours: 12 }),
    policies: [
      // No `to` list: the agent could pay anyone, which `validate` warns about.
      Policy.erc20Transfer({ token: options.usdc, amount: { lte: parseUnits("5", 6) } }),
      Policy.gas({ maxCost: parseEther("0.005"), period: "lifetime" })
    ]
  })

  const { problems, warnings } = Session.validate(session)
  const lines = Session.describe(session, { tokens: { [options.usdc]: { symbol: "USDC", decimals: 6 } } })
  return { problems, warnings: warnings.map((warning) => warning.code), lines }
}

if (import.meta.main) {
  const { lines, warnings } = review({
    agent: process.env["AGENT_ADDRESS"] as Address,
    usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
  })
  console.log(warnings, lines)
}
