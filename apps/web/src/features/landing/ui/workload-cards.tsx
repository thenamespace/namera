import { AgentAvatar } from "@namera-ai/ui/components/ui/avatar"
import { cn } from "@namera-ai/ui/lib/cn"

const agents = [
  { name: "research-agent", spent: 42, limit: 100 },
  { name: "trading-agent", spent: 412, limit: 500 },
  { name: "payroll-agent", spent: 1200, limit: 5000 }
] as const

/** Every agent on one account, each with its own budget. */
export function AgentsOverview() {
  return (
    <ul className="m-0 grid list-none gap-1 p-4">
      {agents.map((agent) => {
        const share = agent.spent / agent.limit
        return (
          <li
            key={agent.name}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-2 py-2.5"
          >
            <AgentAvatar name={agent.name} status="allow" size={32} />
            <span className="grid gap-1.5">
              <span className="text-[13.5px] text-fg-1">{agent.name}</span>
              <span className="h-1 overflow-hidden rounded-full bg-ink-3">
                <span
                  className={cn("block h-full rounded-full", share > 0.8 ? "bg-warn" : "bg-fg-1")}
                  style={{ width: `${share * 100}%` }}
                />
              </span>
            </span>
            <span className="font-mono text-[12px] text-fg-3 tabular-nums">
              {agent.spent.toLocaleString("en-US")} / {agent.limit.toLocaleString("en-US")}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

const days = [38, 64, 51, 82, 47, 93, 71] as const
const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const

/** USDC spent per day against the daily limit. */
export function SpendChart() {
  return (
    <div className="grid gap-4 p-6">
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-label text-fg-4 uppercase">Spent this week</span>
        <span className="text-[22px] font-medium tracking-[-0.03em] text-fg-1 tabular-nums">
          446 <span className="text-[13px] font-normal text-fg-3">USDC</span>
        </span>
      </div>
      <div className="relative grid h-32 grid-cols-7 items-end gap-2.5">
        <span className="absolute inset-x-0 top-[7%] border-t border-dashed border-line-3" />
        <span className="absolute top-[7%] right-0 -translate-y-full pb-1 font-mono text-[10.5px] text-fg-4">
          limit
        </span>
        {days.map((value, index) => (
          <span
            key={labels[index]}
            className={cn(
              "rounded-t-md bg-linear-to-t transition-[height]",
              value > 90 ? "from-[#5c4314] to-warn" : "from-[#2c2563] to-[#a99dff]"
            )}
            style={{ height: `${value}%` }}
          />
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2.5 font-mono text-[10.5px] text-fg-4">
        {labels.map((label) => <span key={label} className="text-center">{label}</span>)}
      </div>
    </div>
  )
}
