import { cn } from "@namera-ai/ui/lib/cn"
import type { LayerShot } from "@namera-ai/ui/three/layer-hero"
import { useCallback, useRef, useState } from "react"

/* The hero's agents and what they try. The render decides whether each shot is allowed; the page picks an operation
   that fits that outcome from the agent's own repertoire, so every refusal breaks a rule a reader can name. */

type Logo = "aave" | "uniswap" | "morpho" | "lido" | "usdc" | "eth" | "ens" | "pepe"

export interface Operation {
  readonly logo: Logo
  readonly protocol: string
  readonly action: string
  /** Why it was refused; allowed operations have none. */
  readonly reason?: string
}

interface Agent {
  readonly name: string
  readonly allowed: readonly [Operation, ...Array<Operation>]
  readonly refused: readonly [Operation, ...Array<Operation>]
}

export const AGENTS: ReadonlyArray<Agent> = [
  {
    name: "trading-agent",
    allowed: [
      { logo: "uniswap", protocol: "Uniswap", action: "Swapped 500 USDC for ETH" },
      { logo: "uniswap", protocol: "Uniswap", action: "Swapped 0.2 ETH for USDC" }
    ],
    refused: [{ logo: "pepe", protocol: "Uniswap", action: "Swap 900 USDC for PEPE", reason: "PEPE is not allowed" }]
  },
  {
    name: "yield-agent",
    allowed: [
      { logo: "aave", protocol: "Aave", action: "Supplied 1,200 USDC" },
      { logo: "morpho", protocol: "Morpho", action: "Deposited 800 USDC" },
      { logo: "lido", protocol: "Lido", action: "Staked 0.5 ETH" }
    ],
    refused: [{ logo: "aave", protocol: "Aave", action: "Withdraw to 0x7a3f…91c2", reason: "Not an allowed recipient" }]
  },
  {
    name: "payments-agent",
    allowed: [
      { logo: "usdc", protocol: "USDC", action: "Paid acme.eth 120 USDC" },
      { logo: "ens", protocol: "ENS", action: "Renewed agent.eth" }
    ],
    refused: [{ logo: "usdc", protocol: "USDC", action: "Send 4,000 USDC", reason: "Over the daily limit" }]
  },
  {
    name: "research-agent",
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

export type Status = "checking" | "allowed" | "refused"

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
