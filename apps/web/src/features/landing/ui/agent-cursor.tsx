import { cn } from "@namera-ai/ui/lib/cn"
import { type Ref, useEffect, useId, useState } from "react"
import { AGENTS, type AgentState, ProtocolLogo } from "./hero-activity.tsx"

/* Agents drawn as collaborators' cursors: each drifts in its own patch of the hero, presses to send an operation (the
   render fires a comet from the pointer's tip), and carries a name tag and a callout with what it tried, where, and
   the verdict. */

/** Where each agent's cursor wanders, in % of the hero: x and y ranges. Callouts hang on the outer side (left
    agents label to their left, right agents to their right), since shots fly inwards and would cross them. */
const ZONES: ReadonlyArray<{ readonly x: readonly [number, number]; readonly y: readonly [number, number] }> = [
  { x: [18, 23], y: [17, 30] },
  { x: [16, 21], y: [40, 52] },
  { x: [77, 82], y: [15, 28] },
  { x: [79, 84], y: [38, 50] }
]

const pick = ([low, high]: readonly [number, number]) => low + Math.random() * (high - low)

/** A rounded pointer, lit from above. Its tip sits at (4.5, 3). */
function Pointer({ className }: { readonly className?: string }) {
  const shade = useId()
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" className={className}>
      <defs>
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d4d7df" />
        </linearGradient>
      </defs>
      <path
        d="M4.5 3.9c0-.8.9-1.27 1.56-.82l13.3 9.02c.72.49.45 1.61-.41 1.71l-5.2.62a1.2 1.2 0 0 0-.88.58l-2.72 4.62c-.45.76-1.6.55-1.75-.32L4.5 3.9Z"
        fill={`url(#${shade})`}
        stroke="#0b0b0e"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface AgentCursorProps {
  readonly index: number
  readonly state: AgentState
  /** The pointer's tip: where its operations leave from. */
  readonly ref?: Ref<HTMLSpanElement>
}

export function AgentCursor({ index, ref, state }: AgentCursorProps) {
  const agent = AGENTS[index]
  const zone = ZONES[index] ?? ZONES[0]
  const [spot, setSpot] = useState(() => ({ x: ((zone?.x[0] ?? 0) + (zone?.x[1] ?? 0)) / 2, y: zone?.y[0] ?? 0 }))
  const { operation, serial, status } = state
  // Callouts go on the outer side: to the left of left-hand cursors.
  const outerLeft = (zone?.x[0] ?? 0) < 50

  // Each shot flips the status from checking to a verdict; once decided, wander to a new spot for the next one.
  useEffect(() => {
    if (status === "checking" || !zone) return
    const timer = setTimeout(() => setSpot({ x: pick(zone.x), y: pick(zone.y) }), 700)
    return () => clearTimeout(timer)
  }, [status, zone])

  const reason = status === "refused" ? operation.reason : undefined
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-1 hidden transition-[left,top] duration-[1600ms] ease-[cubic-bezier(0.45,0,0.2,1)] motion-reduce:transition-none min-[1320px]:block"
      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
    >
      <span ref={ref} className="absolute top-0 left-0 size-0" />
      {status === "checking" && (
        <span
          key={`tap-${serial}`}
          className="absolute -top-3 -left-3 size-6 rounded-full border border-white/50 animate-[tap_.6s_ease-out_both]"
        />
      )}
      <Pointer
        key={`press-${serial}`}
        className="absolute -top-[3px] -left-[4.5px] origin-[4.5px_3px] drop-shadow-[0_3px_6px_rgb(0_0_0/0.55)] animate-[click_.35s_ease-out]"
      />
      <div
        className={cn(
          "absolute top-[22px] grid gap-2",
          outerLeft ? "right-[2px] justify-items-end" : "left-[14px] justify-items-start"
        )}
      >
        <span className="flex items-baseline gap-1.5 rounded-[7px] bg-white px-2 py-[3px] shadow-[0_4px_12px_-4px_rgb(0_0_0/0.6)]">
          <span className="text-[12px] font-medium text-[#0b0b0e]">{agent?.name}</span>
          <span className="text-[11px] text-[#0b0b0e]/50">{agent?.role}</span>
        </span>
        <div
          key={serial}
          className={cn(
            "grid w-max max-w-[220px] gap-1 border-white/20 animate-[rise_.45s_var(--ease-glide)_both]",
            outerLeft ? "justify-items-end border-r pr-3 text-right" : "justify-items-start border-l pl-3"
          )}
        >
          <span className="text-[13px] text-fg-1">{operation.action}</span>
          <span className={cn("flex items-center gap-1.5 text-[11.5px] text-fg-3", outerLeft && "flex-row-reverse")}>
            <ProtocolLogo logo={operation.logo} size={15} />
            {operation.venue}
          </span>
          <span
            className={cn(
              "flex items-center gap-1.5 font-mono text-[10.5px]",
              outerLeft && "flex-row-reverse",
              status === "refused" ? "text-deny" : "text-fg-3"
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                status === "checking" && "animate-pulse bg-fg-3",
                status === "allowed" && "bg-allow",
                status === "refused" && "bg-deny"
              )}
            />
            {status === "checking" ? "Checking policies" : reason ?? "Allowed"}
          </span>
        </div>
      </div>
    </div>
  )
}
