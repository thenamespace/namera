import { type Ref, useEffect, useState } from "react"
import { Icon } from "../../icons/icon.tsx"
import { CheckIcon, CloseIcon } from "../../icons/set.tsx"
import { cn } from "../../lib/cn.ts"
import type { AgentState, LayerAgent } from "./agent-activity.tsx"

/* Agents drawn as multiplayer cursors: each in its protocol's colour, drifting in its own patch of the scene. It presses
   to send an operation (the render fires a comet from the pointer's tip) and shows one line: what it tried, and the
   verdict. */

/** Where each agent's cursor wanders, in % of the scene: x and y ranges. Labels hang on the outer side (left agents
    to their left, right agents to their right), since shots fly inwards and would cross them. */
const ZONES: ReadonlyArray<{ readonly x: readonly [number, number]; readonly y: readonly [number, number] }> = [
  { x: [19, 24], y: [18, 30] },
  { x: [17, 22], y: [42, 52] },
  { x: [76, 81], y: [16, 28] },
  { x: [78, 83], y: [40, 50] }
]

const pick = ([low, high]: readonly [number, number]) => low + Math.random() * (high - low)

interface AgentCursorProps {
  readonly agent: LayerAgent
  /** Its place among the agents, which picks its patch. */
  readonly index: number
  readonly state: AgentState
  /** The pointer's tip: where its operations leave from. */
  readonly ref?: Ref<HTMLSpanElement>
}

export function AgentCursor({ agent, index, ref, state }: AgentCursorProps) {
  const zone = ZONES[index] ?? ZONES[0]
  const [spot, setSpot] = useState(() => ({ x: ((zone?.x[0] ?? 0) + (zone?.x[1] ?? 0)) / 2, y: zone?.y[0] ?? 0 }))
  const { operation, serial, status } = state
  const outerLeft = (zone?.x[0] ?? 0) < 50
  const color = agent.color

  // Each shot flips the status from checking to a verdict; once decided, wander to a new spot for the next one.
  useEffect(() => {
    if (status === "checking" || !zone) return
    const timer = setTimeout(() => setSpot({ x: pick(zone.x), y: pick(zone.y) }), 700)
    return () => clearTimeout(timer)
  }, [status, zone])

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
          className="absolute -top-3 -left-3 size-6 rounded-full border animate-[tap_.6s_ease-out_both]"
          style={{ borderColor: color }}
        />
      )}
      {/* The pointer, tip at (2, 2): solid colour with a white keyline, like a collaborator's cursor. */}
      <svg
        key={`press-${serial}`}
        width="20"
        height="22"
        viewBox="0 0 20 22"
        className="absolute -top-[2px] -left-[2px] origin-[2px_2px] drop-shadow-[0_2px_4px_rgb(0_0_0/0.5)] animate-[click_.35s_ease-out]"
      >
        <path
          d="M2.6 2.3c-.35-.17-.72.18-.56.53l6.9 16.4c.16.38.7.37.85-.02l2.2-5.6c.06-.15.18-.27.33-.33l5.6-2.2c.39-.15.4-.69.02-.85L2.6 2.3Z"
          fill={color}
          stroke="#fff"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <div
        className={cn(
          "absolute top-[20px] grid gap-1.5",
          outerLeft ? "right-[4px] justify-items-end" : "left-[16px] justify-items-start"
        )}
      >
        <span
          className={cn(
            "px-2 py-[3px] text-[12px] font-medium whitespace-nowrap text-white shadow-[0_4px_12px_-4px_rgb(0_0_0/0.6)]",
            outerLeft ? "rounded-[8px] rounded-tr-[2px]" : "rounded-[8px] rounded-tl-[2px]"
          )}
          style={{ backgroundColor: color }}
        >
          {agent.name}
        </span>
        <span
          key={serial}
          className={cn(
            "flex items-center gap-1.5 text-[12px] whitespace-nowrap text-fg-2 animate-[rise_.4s_var(--ease-glide)_both]",
            outerLeft && "flex-row-reverse"
          )}
        >
          {status === "checking" && (
            <span className="size-2.5 animate-spin rounded-full border border-fg-3 border-t-transparent" />
          )}
          {status === "allowed" && <Icon icon={CheckIcon} size={12} className="text-allow" />}
          {status === "refused" && <Icon icon={CloseIcon} size={12} className="text-deny" />}
          <span className={status === "refused" ? "text-fg-3 line-through decoration-deny/60" : undefined}>
            {operation.action}
          </span>
        </span>
      </div>
    </div>
  )
}
