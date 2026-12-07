import { Icon } from "@namera-ai/ui/icons/icon"
import { InvoiceIcon, ResearchIcon, TradingIcon, YieldIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import type { LayerShot } from "@namera-ai/ui/three/layer-hero"
import { type CSSProperties, type Ref, useCallback, useRef, useState } from "react"

/* The hero's agents and what they try. The render decides whether each shot is allowed; the page picks an operation
   that fits that outcome from the agent's own repertoire, so every refusal breaks a rule its card states. */

type Logo = "aave" | "uniswap" | "morpho" | "lido" | "usdc" | "eth" | "ens" | "pepe"

interface Operation {
  readonly logo: Logo
  readonly protocol: string
  readonly action: string
  /** Why it was refused; allowed operations have none. */
  readonly reason?: string
}

interface Agent {
  readonly name: string
  readonly icon: typeof TradingIcon
  readonly hue: string
  /** The rule the card shows under the name. */
  readonly budget: string
  readonly allowed: readonly [Operation, ...Array<Operation>]
  readonly refused: readonly [Operation, ...Array<Operation>]
}

export const AGENTS: ReadonlyArray<Agent> = [
  {
    name: "Trading agent",
    icon: TradingIcon,
    hue: "#9d8cff",
    budget: "2,000 USDC a day",
    allowed: [
      { logo: "uniswap", protocol: "Uniswap", action: "Swapped 500 USDC for ETH" },
      { logo: "uniswap", protocol: "Uniswap", action: "Swapped 0.2 ETH for USDC" }
    ],
    refused: [{ logo: "pepe", protocol: "Uniswap", action: "Swap 900 USDC for PEPE", reason: "PEPE is not allowed" }]
  },
  {
    name: "Yield agent",
    icon: YieldIcon,
    hue: "#3dd6c6",
    budget: "Aave, Morpho and Lido",
    allowed: [
      { logo: "aave", protocol: "Aave", action: "Supplied 1,200 USDC" },
      { logo: "morpho", protocol: "Morpho", action: "Deposited 800 USDC" },
      { logo: "lido", protocol: "Lido", action: "Staked 0.5 ETH" }
    ],
    refused: [{ logo: "aave", protocol: "Aave", action: "Withdraw to 0x7a3f…91c2", reason: "Not an allowed recipient" }]
  },
  {
    name: "Payments agent",
    icon: InvoiceIcon,
    hue: "#f5b544",
    budget: "1,000 USDC a day",
    allowed: [
      { logo: "usdc", protocol: "USDC", action: "Paid acme.eth 120 USDC" },
      { logo: "ens", protocol: "ENS", action: "Renewed agent.eth" }
    ],
    refused: [{ logo: "usdc", protocol: "USDC", action: "Send 4,000 USDC", reason: "Over the daily limit" }]
  },
  {
    name: "Research agent",
    icon: ResearchIcon,
    hue: "#60a5fa",
    budget: "50 USDC a day",
    allowed: [
      { logo: "usdc", protocol: "USDC", action: "Paid data.eth 5 USDC" },
      { logo: "eth", protocol: "ETH", action: "Paid 0.01 ETH for compute" }
    ],
    refused: [{ logo: "usdc", protocol: "USDC", action: "Approve unlimited USDC", reason: "No rule allows approvals" }]
  }
]

export function ProtocolLogo({ logo, size = 30 }: { readonly logo: Logo; readonly size?: number }) {
  // Morpho's mark is a filled disc; the others are glyphs set on a dark tile.
  const glyph = logo === "morpho" ? size : Math.round(size * 0.66)
  return (
    <span
      className="grid flex-none place-items-center overflow-hidden rounded-full border border-line-1 bg-[#141418]"
      style={{ width: size, height: size }}
    >
      <img src={`/logos/protocols/${logo}.svg`} alt="" width={glyph} height={glyph} decoding="async" />
    </span>
  )
}

type Status = "checking" | "allowed" | "refused"

export interface AgentState {
  readonly name: string
  readonly operation: Operation
  readonly status: Status
  /** Changes with every new operation, to replay its entrance. */
  readonly serial: number
}

export interface Entry extends Operation {
  readonly id: number
}

/** Follows the render: what each agent is doing now, and a log of decisions for screens without the cards. */
export function useAgentActivity() {
  const [agents, setAgents] = useState<ReadonlyArray<AgentState>>(() =>
    AGENTS.map((agent) => ({ name: agent.name, operation: agent.allowed[0], status: "allowed", serial: 0 }))
  )
  const [log, setLog] = useState<ReadonlyArray<Entry>>([])
  const inFlight = useRef<Array<Operation | undefined>>([])
  const picks = useRef(AGENTS.map(() => ({ allowed: 1, refused: 0 })))
  const serial = useRef(1)
  const lastLog = useRef(0)

  const onFire = useCallback(({ agent, allowed }: LayerShot) => {
    const profile = AGENTS[agent]
    const pick = picks.current[agent]
    if (!profile || !pick) return
    const pool = allowed ? profile.allowed : profile.refused
    const operation = pool[(allowed ? pick.allowed++ : pick.refused++) % pool.length] ?? pool[0]
    inFlight.current[agent] = operation
    const next = serial.current++
    setAgents((current) =>
      current.map((state, i) => (i === agent ? { ...state, operation, status: "checking", serial: next } : state))
    )
  }, [])

  const onDecision = useCallback(({ agent, allowed }: LayerShot) => {
    setAgents((current) =>
      current.map((state, i) => (i === agent ? { ...state, status: allowed ? "allowed" : "refused" } : state))
    )
    const operation = inFlight.current[agent]
    const now = performance.now()
    if (!operation || now - lastLog.current < 1200) return
    lastLog.current = now
    const id = serial.current++
    setLog((current) => [{ ...operation, id }, ...current].slice(0, 3))
  }, [])

  return { agents, log, onFire, onDecision }
}

const STATUS_LABEL: Record<Status, string> = { checking: "Checking", allowed: "Allowed", refused: "Refused" }

interface AgentCardProps {
  readonly index: number
  readonly state: AgentState
  readonly className?: string
  readonly style?: CSSProperties
  readonly ref?: Ref<HTMLDivElement>
}

/** An agent floating around the hero: who it is, its budget, what it just tried, and the verdict. */
export function AgentCard({ className, index, ref, state, style }: AgentCardProps) {
  const agent = AGENTS[index]
  if (!agent) return null
  const { operation, status } = state
  const reason = status === "refused" ? operation.reason : undefined
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none w-[272px] rounded-2xl border bg-ink-1 p-2.5 text-left shadow-[0_18px_44px_-18px_rgb(0_0_0/0.95)] transition-[border-color] duration-500",
        status === "allowed" && "border-allow/25",
        status === "refused" && "border-deny/40",
        status === "checking" && "border-line-2",
        className
      )}
      style={style}
    >
      <div className="flex items-center gap-2.5 px-0.5">
        <span
          className="grid size-8 flex-none place-items-center rounded-[10px] border"
          style={{
            color: agent.hue,
            borderColor: `color-mix(in oklab, ${agent.hue} 30%, transparent)`,
            background:
              `linear-gradient(160deg, color-mix(in oklab, ${agent.hue} 26%, transparent), color-mix(in oklab, ${agent.hue} 6%, transparent))`
          }}
        >
          <Icon icon={agent.icon} size={16} />
        </span>
        <span className="grid min-w-0">
          <span className="truncate text-[13px] text-fg-1">{agent.name}</span>
          <span className="truncate font-mono text-[10.5px] text-fg-3">{agent.budget}</span>
        </span>
        <span
          className={cn(
            "ml-auto flex flex-none items-center gap-1.5 rounded-full px-2 py-0.5 font-mono text-[10px]",
            status === "checking" && "bg-white/6 text-fg-2",
            status === "allowed" && "bg-allow/12 text-allow",
            status === "refused" && "bg-deny/12 text-deny"
          )}
        >
          {status === "checking" && <span className="size-1.5 animate-pulse rounded-full bg-fg-2" />}
          {STATUS_LABEL[status]}
        </span>
      </div>
      <div
        key={state.serial}
        className="mt-2.5 flex items-center gap-2.5 rounded-xl border border-line-1 bg-ink-0 px-2 py-1.5 animate-[rise_.45s_var(--ease-glide)_both]"
      >
        <ProtocolLogo logo={operation.logo} size={24} />
        <span className="grid min-w-0">
          <span className="truncate text-[12.5px] text-fg-1">{operation.action}</span>
          <span className={cn("truncate font-mono text-[10.5px]", reason ? "text-deny" : "text-fg-3")}>
            {reason ?? operation.protocol}
          </span>
        </span>
      </div>
    </div>
  )
}

/** Row height plus gap: rows slide with transforms, so a new entry never shifts layout. */
const ROW = 64

/** Recent decisions, newest on top. Sized by its container. */
export function ActivityLog(
  { className, entries }: { readonly entries: ReadonlyArray<Entry>; readonly className?: string }
) {
  return (
    <ol aria-hidden="true" className={cn("pointer-events-none relative m-0 list-none p-0", className)}>
      {entries.map((entry, i) => (
        <li
          key={entry.id}
          className="absolute inset-x-0 top-0 flex h-14 items-center gap-3 rounded-2xl border border-line-1 bg-ink-1 pr-3 pl-2.5 text-left transition-[translate,opacity] duration-500 ease-(--ease-glide) starting:opacity-0"
          style={{ translate: `0 ${i * ROW}px`, opacity: 1 - i * 0.25 }}
        >
          <ProtocolLogo logo={entry.logo} />
          <span className="grid min-w-0 gap-0.5">
            <span className="truncate text-[13.5px] text-fg-1">{entry.action}</span>
            <span className={cn("truncate font-mono text-[11px]", entry.reason ? "text-deny" : "text-fg-3")}>
              {entry.reason ?? entry.protocol}
            </span>
          </span>
          <span
            className={cn(
              "ml-auto flex-none rounded-full px-2 py-0.5 font-mono text-[10.5px]",
              entry.reason ? "bg-deny/12 text-deny" : "bg-allow/12 text-allow"
            )}
          >
            {entry.reason ? "Refused" : "Allowed"}
          </span>
        </li>
      ))}
    </ol>
  )
}
