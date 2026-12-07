import { DryRun, StatusFeed } from "@namera-ai/ui/illustrations/dev-cards"
import { GlowCard } from "@namera-ai/ui/illustrations/glow-card"
import type { ReactNode } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Two live SDK calls: a dry run and a grant's status." }

function Card({ api, children }: { readonly api: string; readonly children: ReactNode }) {
  return (
    <GlowCard>
      <div className="flex h-11 items-center border-b border-line-1 px-6 font-mono text-[12px] text-fg-2">{api}</div>
      {children}
    </GlowCard>
  )
}

export default function DeveloperCardsDemo() {
  return (
    <Preview className="grid gap-6 md:grid-cols-2">
      <Card api="Grant.check">
        <DryRun />
      </Card>
      <Card api="Grant.watchStatus">
        <StatusFeed />
      </Card>
    </Preview>
  )
}
