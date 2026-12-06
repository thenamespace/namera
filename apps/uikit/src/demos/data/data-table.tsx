import { Button } from "@namera-ai/ui/components/ui/button"
import { createDataTableColumns, DataTable, DataTableMatch } from "@namera-ai/ui/components/ui/data-table"
import { Icon } from "@namera-ai/ui/icons/icon"
import { AgentIcon, CloseIcon, DeleteIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { useState } from "react"

type Status = "active" | "expiring" | "revoked" | "expired"

interface Session {
  readonly id: string
  readonly agent: string
  readonly account: string
  readonly grant: string
  readonly status: Status
  readonly chain: string
  readonly chains: number
  readonly policy: string
  readonly spent: number
  readonly limit: number
  readonly expires: number
}

const AGENTS = ["research-agent", "trader", "checkout-bot", "mcp-server", "rebalancer", "payroll", "scout", "dca-bot"]
const CHAINS = ["Base", "Sepolia", "Base Sepolia", "Arbitrum Sepolia", "OP Sepolia"]
const POLICIES = ["Policy.spend", "Policy.call", "Policy.rate", "Policy.spend + call"]
const LIMITS = [25, 50, 100, 250, 1000]
const NOW = Date.UTC(2026, 11, 6, 14, 30)

const random = (seed: number) => {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const r = random(7)
function pick<A>(items: ReadonlyArray<A>): A {
  return items[Math.floor(r() * items.length)]!
}
const hex = (n: number) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(r() * 16)]).join("")

const SESSIONS: ReadonlyArray<Session> = Array.from({ length: 400 }, (_, i) => {
  const status: Status = r() < 0.62 ? "active" : r() < 0.45 ? "expiring" : r() < 0.6 ? "revoked" : "expired"
  const limit = pick(LIMITS)
  const hours = status === "expiring" ? r() * 20 : status === "expired" ? -r() * 200 : 24 + r() * 400
  return {
    id: `s${i}`,
    agent: `${AGENTS[i % AGENTS.length]}${
      i >= AGENTS.length ? `-${String(Math.floor(i / AGENTS.length)).padStart(2, "0")}` : ""
    }`,
    account: `0x${hex(4)}…${hex(4)}`,
    grant: `nmr1_${hex(3)}…${hex(4)}`,
    status,
    chain: pick(CHAINS),
    chains: 1 + Math.floor(r() * 4),
    policy: pick(POLICIES),
    spent: status === "revoked" || status === "expired" ? 0 : Math.round(r() * limit * 100) / 100,
    limit,
    expires: NOW + hours * 3600e3
  }
})

const expiry = (t: number) => {
  const hours = (t - NOW) / 3600e3
  if (hours < 0) return "ended"
  if (hours < 24) return `in ${Math.max(1, Math.round(hours))}h`
  return `in ${Math.round(hours / 24)}d`
}

const tone: Record<Status, string> = {
  active: "text-allow bg-allow/10 shadow-[inset_0_0_0_0.75px_rgb(61_220_151/0.22)]",
  expiring: "text-warn bg-warn/10 shadow-[inset_0_0_0_0.75px_rgb(245_183_78/0.22)]",
  revoked: "text-deny bg-deny/10 shadow-[inset_0_0_0_0.75px_rgb(255_97_102/0.22)]",
  expired: "text-fg-3 bg-white/5 shadow-[inset_0_0_0_0.75px_var(--line-2)]"
}

const column = createDataTableColumns<Session>()
const columns = [
  column.accessor("agent", {
    header: "Agent",
    sortFn: "alphanumeric",
    meta: { width: 220 },
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-2.5 font-medium tracking-[-0.005em] text-fg-1">
        <span className="grid size-6 flex-none place-items-center rounded-[30%] bg-linear-160 from-ink-5 to-ink-2 shadow-[inset_0_0_0_0.75px_var(--line-3)]">
          <Icon icon={AgentIcon} size={12} />
        </span>
        <span className="truncate">
          <DataTableMatch text={row.original.agent} />
        </span>
      </div>
    )
  }),
  column.accessor("account", {
    header: "Account",
    enableSorting: false,
    meta: { width: 130 },
    cell: (cell) => (
      <span className="font-mono text-xs text-fg-3">
        <DataTableMatch text={cell.getValue()} />
      </span>
    )
  }),
  column.accessor("grant", {
    header: "Grant",
    enableSorting: false,
    meta: { width: 140 },
    cell: (cell) => <span className="font-mono text-xs text-fg-3">{cell.getValue()}</span>
  }),
  column.accessor("status", {
    header: "Status",
    sortFn: "alphanumeric",
    meta: { width: 116 },
    cell: ({ row }) => (
      <span
        className={cn(
          "inline-flex h-[22px] items-center gap-1.5 rounded-[7px] px-2 font-sans text-xs font-medium capitalize",
          tone[row.original.status]
        )}
      >
        {row.original.status !== "expired" && (
          <i className="size-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />
        )}
        {row.original.status}
      </span>
    )
  }),
  column.accessor("chain", {
    header: "Chains",
    sortFn: "alphanumeric",
    meta: { width: 170 },
    cell: ({ row }) => (
      <span>
        {row.original.chain}
        {row.original.chains > 1 && (
          <span className="ml-1 font-mono text-xs text-fg-3">+{row.original.chains - 1}</span>
        )}
      </span>
    )
  }),
  column.accessor("policy", {
    header: "Policy",
    sortFn: "alphanumeric",
    meta: { width: 170 },
    cell: (cell) => <span className="font-mono text-xs text-fg-2">{cell.getValue()}</span>
  }),
  column.accessor((session) => session.spent / session.limit, {
    id: "spent",
    header: "Spent today",
    sortFn: "basic",
    enableGlobalFilter: false,
    meta: { width: 150, align: "end", label: "Spent today" },
    cell: ({ row }) => {
      const { spent, limit } = row.original
      const used = spent / limit
      return (
        <div className="grid justify-items-end gap-1.5">
          <span className="font-mono text-xs text-fg-2">
            {spent.toFixed(2)} <small className="text-[11px] text-fg-4">/ {limit} USDC</small>
          </span>
          <div className="h-[3px] w-[72px] overflow-hidden rounded-xs bg-white/7">
            <i
              className={cn(
                "block h-full rounded-[inherit] bg-fg-2",
                used >= 0.95 ? "bg-deny" : used >= 0.8 ? "bg-warn" : undefined
              )}
              style={{ width: `${used * 100}%` }}
            />
          </div>
        </div>
      )
    }
  }),
  column.accessor("expires", {
    header: "Expires",
    sortFn: "basic",
    enableGlobalFilter: false,
    meta: { width: 110, align: "end" },
    cell: (cell) => <span className="font-mono text-xs text-fg-3">{expiry(cell.getValue())}</span>
  })
]

export const meta = {
  description:
    "Every session an account has granted: sort, search, select and revoke. Four hundred rows, about twenty in the DOM."
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function DataTableDemo() {
  const [revoked, setRevoked] = useState<ReadonlySet<string>>(() => new Set())
  const [sessions, setSessions] = useState(SESSIONS)

  return (
    <div className="grid gap-6">
      <DataTable
        label="Sessions"
        noun="sessions"
        columns={columns}
        data={sessions}
        getRowId={(session) => session.id}
        getRowLabel={(session) => session.agent}
        isRowMuted={(session) => session.status === "revoked" || session.status === "expired"}
        initialSorting={[{ id: "spent", desc: true }]}
        initialColumnVisibility={{ grant: false }}
        searchPlaceholder="Filter agent, account, chain"
        renderSelectionActions={({ rows, clear }) => {
          const revocable = rows.filter((session) => session.status !== "revoked")
          return (
            <>
              <Button
                size="sm"
                variant="danger"
                disabled={revocable.length === 0}
                onClick={async () => {
                  await wait(900)
                  const ids = new Set(revocable.map((session) => session.id))
                  setSessions((all) =>
                    all.map((session) => (ids.has(session.id) ? { ...session, status: "revoked", spent: 0 } : session))
                  )
                  setRevoked((all) => new Set([...all, ...ids]))
                  clear()
                }}
              >
                <Icon icon={DeleteIcon} />
                Revoke {revocable.length > 0 ? revocable.length : ""}
              </Button>
              <Button size="sm" variant="ghost" onClick={clear}>
                <Icon icon={CloseIcon} />
                Clear
              </Button>
            </>
          )
        }}
        footer={
          <>
            <span>Grant.toAccount · 0x7a3f…c91e</span>
            <span>{revoked.size > 0 ? `${revoked.size} revoked this session` : "sorted by spend"}</span>
          </>
        }
      />
    </div>
  )
}
