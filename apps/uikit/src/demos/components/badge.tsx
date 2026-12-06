import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Small status labels. Colour only when they report state: allow, deny, active, warn."
}

const sessions = [
  {
    agent: "trader.agent",
    signer: "0x7a3f…c91e",
    status: "Active",
    tone: "active",
    pulse: true,
    spent: "182 / 250 USDC"
  },
  {
    agent: "payroll.agent",
    signer: "0x19bd…04a2",
    status: "Allowed",
    tone: "allow",
    pulse: false,
    spent: "1,200 / 5,000 USDC"
  },
  {
    agent: "research.agent",
    signer: "0xe2c0…7f13",
    status: "Near limit",
    tone: "warn",
    pulse: false,
    spent: "238 / 250 USDC"
  },
  {
    agent: "rebalancer.agent",
    signer: "0x5d71…b8e9",
    status: "Revoked",
    tone: "deny",
    pulse: false,
    spent: "0 / 1,000 USDC"
  }
] as const

export default function BadgeDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <div className="grid w-[34rem] overflow-hidden rounded-[18px] bg-ink-1 shadow-hairline">
          {sessions.map((session) => (
            <div
              key={session.agent}
              className="flex items-center gap-3 px-4 py-3 not-first:border-t-[0.75px] not-first:border-line-1"
            >
              <div className="grid flex-1 gap-1">
                <span className="font-sans text-sm font-[450] text-fg-1">{session.agent}</span>
                <span className="inline-flex items-center gap-1.5 font-sans text-[12.5px] text-fg-3">
                  Signer <Badge size="sm" mono>{session.signer}</Badge>
                </span>
              </div>
              <div className="grid justify-items-end gap-1.5">
                <Badge tone={session.tone} dot pulse={session.pulse}>{session.status}</Badge>
                <span className="font-sans text-xs text-fg-4 tabular-nums">{session.spent}</span>
              </div>
            </div>
          ))}
        </div>
      </Preview>
      <Preview label="Tones" className="flex-col">
        {(["soft", "outline", "solid"] as const).map((variant) => (
          <div key={variant} className="flex flex-wrap justify-center gap-2">
            <Badge variant={variant}>Muted</Badge>
            <Badge variant={variant} tone="allow">Allowed</Badge>
            <Badge variant={variant} tone="deny">Denied</Badge>
            <Badge variant={variant} tone="active">Active</Badge>
            <Badge variant={variant} tone="warn">Warn</Badge>
          </div>
        ))}
      </Preview>
      <Preview label="Sizes and dots" className="gap-3">
        <Badge size="sm" tone="active" dot>Small</Badge>
        <Badge tone="allow" dot>Medium</Badge>
        <Badge size="lg" tone="active" dot pulse>Live</Badge>
        <Badge mono>8453</Badge>
        <Badge dot>Idle</Badge>
      </Preview>
    </div>
  )
}
