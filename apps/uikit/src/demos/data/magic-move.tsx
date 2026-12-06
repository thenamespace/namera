import { MagicMove } from "@namera-ai/ui/code/magic-move"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Step through code as it grows: tokens glide to their new places between states." }

const signer = `const session = Session.from({
  signer: SessionKey.ecdsa(agent)
})`
const expiry = `const session = Session.from({
  signer: SessionKey.ecdsa(agent),
  validUntil: Session.expiresIn({ days: 7 })
})`
const policies = `const session = Session.from({
  signer: SessionKey.ecdsa(agent),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.spend({ token: USDC, amount: 50_000_000n, period: "day" }),
    Policy.rateLimit({ count: 60, period: "hour" })
  ]
})`

const steps = [
  { label: "Signer", code: signer },
  { label: "Expiry", code: expiry },
  { label: "Policies", code: policies },
  {
    label: "Grant",
    code: `${policies}

const grant = await Grant.create({ account, session, chain: base })
const token = Grant.serialize(grant, { format: "token" })`
  }
]

export default function MagicMoveDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Building a session" className="block min-h-0 p-6">
        <MagicMove title="session.ts" steps={steps} />
      </Preview>
    </div>
  )
}
