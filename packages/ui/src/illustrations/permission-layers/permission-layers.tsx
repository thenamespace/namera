import { type RefObject, useRef } from "react"
import { chainLogo, CHAINS } from "../../assets/logos.ts"
import { LayerHero } from "../../three/layer-hero.tsx"
import { ActivityLog, AGENTS, type LayerAgent, useAgentActivity } from "./agent-activity.tsx"
import { AgentCursor } from "./agent-cursor.tsx"

/* Everything in the permission layers that moves: the render behind the copy, the agents' cursors around it, and the
   decision log for screens too narrow for the cursors. Load it lazily, with the render, so none of it weighs on the
   first paint. It fills its nearest positioned ancestor. */

const CHAIN_LOGOS = CHAINS.map(chainLogo)

// Fade the render in at the top; the chain plate sits just above the bottom edge, so that stays sharp.
const sceneFade = { maskImage: "linear-gradient(180deg, transparent, #000 12%)" } as const

export interface PermissionLayersProps {
  /** The box the layers are framed in. */
  readonly stage: RefObject<HTMLDivElement | null>
  /** Up to four agents, each wandering its own patch; sample agents by default. */
  readonly agents?: ReadonlyArray<LayerAgent>
}

export function PermissionLayers({ agents = AGENTS, stage }: PermissionLayersProps) {
  const activity = useAgentActivity(agents)
  const tips = useRef<Array<HTMLSpanElement | null>>([])
  return (
    <>
      <div className="absolute inset-0 -z-1 animate-[fade-in_1.4s_var(--ease-glide)_both]" style={sceneFade}>
        <LayerHero
          className="size-full"
          agents={agents.length}
          chainLogos={CHAIN_LOGOS}
          origins={tips}
          stage={stage}
          onFire={activity.onFire}
          onDecision={activity.onDecision}
        />
      </div>
      {activity.agents.map((state, i) => {
        const agent = agents[i]
        if (agent === undefined) return null
        return (
          <AgentCursor
            key={state.name}
            ref={(tip) => {
              tips.current[i] = tip
            }}
            agent={agent}
            index={i}
            state={state}
          />
        )
      })}
      <ActivityLog
        entries={activity.log}
        className="absolute inset-x-5 bottom-0 h-[184px] sm:inset-x-[calc(50%-210px)] min-[1320px]:hidden"
      />
    </>
  )
}
