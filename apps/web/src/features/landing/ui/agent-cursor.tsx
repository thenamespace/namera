import { cn } from "@namera-ai/ui/lib/cn"
import { type Ref, useEffect, useState } from "react"
import { AGENTS, type AgentState, ProtocolLogo } from "./hero-activity.tsx"

/* Agents drawn as collaborators' cursors: each drifts in its own patch of the hero, clicks to send an operation (the
   render fires a comet from the cursor's tip), and carries a callout with what it tried and the verdict. */

/** Where each agent's cursor wanders, in % of the hero: x and y ranges. Callouts hang on the outer side (left
    agents label to their left, right agents to their right), since shots fly inwards and would cross them. */
const ZONES: ReadonlyArray<{ readonly x: readonly [number, number]; readonly y: readonly [number, number] }> = [
  { x: [18, 23], y: [17, 30] },
  { x: [16, 21], y: [40, 52] },
  { x: [77, 82], y: [15, 28] },
  { x: [79, 84], y: [38, 50] }
]

const pick = ([low, high]: readonly [number, number]) => low + Math.random() * (high - low)

interface AgentCursorProps {
  readonly index: number
  readonly state: AgentState
  /** The cursor's tip: where its operations leave from. */
  readonly ref?: Ref<HTMLSpanElement>
}

export function AgentCursor({ index, ref, state }: AgentCursorProps) {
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
          className="absolute -top-3 -left-3 size-6 rounded-full border border-white/60 animate-[tap_.6s_ease-out_both]"
        />
      )}
      <svg
        key={`press-${serial}`}
        width="18"
        height="22"
        viewBox="0 0 18 22"
        className="absolute top-0 left-0 origin-top-left drop-shadow-[0_2px_4px_rgb(0_0_0/0.6)] animate-[click_.35s_ease-out]"
      >
        <path
          d="M1.5 1.5v16.2l4.4-4.1 2.9 6.4 2.7-1.2-2.9-6.3h6.1L1.5 1.5Z"
          fill="#fff"
          stroke="#0a0a0c"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
      <div
        className={cn(
          "absolute top-6 grid gap-1.5",
          outerLeft ? "right-2 justify-items-end" : "left-3 justify-items-start"
        )}
      >
        <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-black">
          {AGENTS[index]?.name}
        </span>
        <div
          key={serial}
          className={cn(
            "grid w-max max-w-[210px] gap-0.5 border-white/25 animate-[rise_.45s_var(--ease-glide)_both]",
            outerLeft ? "border-r pr-2.5 text-right" : "border-l pl-2.5"
          )}
        >
          <span className={cn("flex items-center gap-1.5 text-[12.5px] text-fg-1", outerLeft && "flex-row-reverse")}>
            <ProtocolLogo logo={operation.logo} size={16} />
            {operation.action}
          </span>
          <span className={cn("font-mono text-[11px]", reason ? "text-deny" : "text-fg-3")}>
            {status === "checking" ? "Checking policies…" : reason ?? "Allowed"}
          </span>
        </div>
      </div>
    </div>
  )
}
