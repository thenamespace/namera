import { AgentAvatar } from "@namera-ai/ui/components/ui/avatar"
import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Button } from "@namera-ai/ui/components/ui/button"
import { cn } from "@namera-ai/ui/lib/cn"
import { useState } from "react"
import { Window } from "./window.tsx"

interface AgentRow {
  readonly name: string
  readonly spent: number
  readonly limit: number
  readonly chains: ReadonlyArray<"base" | "optimism" | "arbitrum">
}

const agents: ReadonlyArray<AgentRow> = [
  { name: "shopping-agent", spent: 85, limit: 200, chains: ["base"] },
  { name: "trading-agent", spent: 412, limit: 500, chains: ["base", "optimism"] },
  { name: "payroll-agent", spent: 1200, limit: 5000, chains: ["base", "arbitrum", "optimism"] }
]

const chainLogo = {
  base: "/logos/base-square.svg",
  optimism: "/logos/optimism.svg",
  arbitrum: "/logos/arbitrum.svg"
} as const

/** Every agent on the account; Revoke turns one off on every chain it uses. */
export function AgentsDashboard() {
  const [revoked, setRevoked] = useState<ReadonlySet<string>>(new Set())
  const toggle = (name: string) =>
    setRevoked((current) => {
      const next = new Set(current)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  return (
    <Window title="Agents">
      <div className="hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto] gap-4 border-b border-line-1 px-5 py-2.5 font-mono text-[11px] text-fg-4 uppercase md:grid">
        <span>Agent</span>
        <span>Chains</span>
        <span>Spent today</span>
        <span className="w-24" />
      </div>
      <ul className="m-0 grid list-none p-0">
        {agents.map((agent) => {
          const off = revoked.has(agent.name)
          return (
            <li
              key={agent.name}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-line-1 px-5 py-4 last:border-b-0 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1.3fr)_auto]"
            >
              <span className="flex min-w-0 items-center gap-3">
                <AgentAvatar name={agent.name} status={off ? "deny" : "allow"} size={32} />
                <span className="grid min-w-0 gap-0.5">
                  <span className={cn("truncate text-[14px]", off ? "text-fg-3 line-through" : "text-fg-1")}>
                    {agent.name}
                  </span>
                  <span>
                    {off
                      ? <Badge tone="deny" size="sm">Revoked</Badge>
                      : <Badge tone="allow" size="sm" dot>Active</Badge>}
                  </span>
                </span>
              </span>
              <span className="hidden items-center gap-1.5 md:flex">
                {agent.chains.map((chain) => (
                  <img
                    key={chain}
                    src={chainLogo[chain]}
                    alt={chain}
                    width={18}
                    height={18}
                    className={cn(off && "opacity-30")}
                  />
                ))}
              </span>
              <span className="hidden gap-1.5 md:grid">
                <span className="text-[13px] text-fg-2 tabular-nums">
                  {agent.spent.toLocaleString("en-US")} / {agent.limit.toLocaleString("en-US")} USDC
                </span>
                <span className="h-1 overflow-hidden rounded-full bg-ink-3">
                  <span
                    className={cn(
                      "block h-full rounded-full",
                      off ? "bg-fg-4" : agent.spent / agent.limit > 0.8 ? "bg-warn" : "bg-fg-1"
                    )}
                    style={{ width: `${(agent.spent / agent.limit) * 100}%` }}
                  />
                </span>
              </span>
              <Button
                variant={off ? "secondary" : "danger"}
                size="sm"
                className="w-24"
                onClick={() => toggle(agent.name)}
                aria-label={off ? `Undo revoking ${agent.name}` : `Revoke ${agent.name}`}
              >
                {off ? "Undo" : "Revoke"}
              </Button>
            </li>
          )
        })}
      </ul>
    </Window>
  )
}
