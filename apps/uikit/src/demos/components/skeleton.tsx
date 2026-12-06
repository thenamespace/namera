import { AgentAvatar } from "@namera-ai/ui/components/ui/avatar"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Skeleton, SkeletonBox } from "@namera-ai/ui/components/ui/skeleton"
import { useEffect, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "skullet measures what will render and draws its shape, so nothing moves when data lands."
}

interface Session {
  readonly agent: string
  readonly account: string
  readonly spent: string
}

const SAMPLE: Session = { agent: "research-agent", account: "0x7a3f…c91e", spent: "31.25 / 50 USDC" }
const SESSIONS: ReadonlyArray<Session> = [
  SAMPLE,
  { agent: "trader", account: "0x52c9…78aa", spent: "12.50 / 50 USDC" },
  { agent: "payroll", account: "0x7a3f…c91e", spent: "0.00 / 200 USDC" }
]

function SessionRow({ session }: { readonly session: Session }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <AgentAvatar name={session.agent} />
      <div className="grid min-w-0 flex-1 gap-1">
        <b className="text-[13.5px] font-medium text-fg-1">{session.agent}</b>
        <span className="font-mono text-xs text-fg-3">{session.account}</span>
      </div>
      <em className="font-mono text-[12.5px] text-fg-2 not-italic tabular-nums">{session.spent}</em>
    </div>
  )
}

export default function SkeletonDemo() {
  const [sessions, setSessions] = useState<ReadonlyArray<Session> | null>(null)
  useEffect(() => {
    if (sessions !== null) return
    const id = setTimeout(() => setSessions(SESSIONS), 2000)
    return () => clearTimeout(id)
  }, [sessions])

  return (
    <div className="grid gap-6">
      <Preview label="Sessions · measured from a sample">
        <div className="grid w-full max-w-lg gap-3">
          <div className="flex justify-end">
            <Button size="sm" variant="ghost" onClick={() => setSessions(null)}>Reload</Button>
          </div>
          <div className="grid rounded-[18px] bg-ink-2 p-1.5 shadow-lift-2">
            <Skeleton data={sessions} sample={SESSIONS} label="Loading sessions">
              {(loaded) => loaded.map((session) => <SessionRow key={session.agent} session={session} />)}
            </Skeleton>
          </div>
        </div>
      </Preview>
      <Preview label="Boxes · no sample">
        <div className="grid w-full max-w-lg gap-2.5">
          <SkeletonBox width="40%" height={14} />
          <SkeletonBox width="100%" height={10} />
          <SkeletonBox width="85%" height={10} />
          <SkeletonBox width={160} height={90} radius={14} />
        </div>
      </Preview>
    </div>
  )
}
