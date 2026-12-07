import { LayerHero } from "@namera-ai/ui/three/layer-hero"
import { type CSSProperties, type RefObject, useRef } from "react"
import { ActivityLog, AgentCard, AGENTS, useAgentActivity } from "./hero-activity.tsx"

/* Everything in the hero that moves: the render behind the copy, the agents around it, and the decision log for
   screens too narrow for the cards. Loaded lazily with the render, so none of it weighs on the first paint. */

/** The chains printed on the render's chain plate. */
const CHAIN_LOGOS = ["/logos/ethereum.svg", "/logos/base-square.svg", "/logos/arbitrum.svg", "/logos/optimism.svg"]

// Fade the render into the page at the top and bottom.
const sceneFade = { maskImage: "linear-gradient(180deg, transparent, #000 12%, #000 90%, transparent)" } as const

/** Where the agent cards float around the copy, by agent. Narrower screens leave too little room beside it. */
const CARD_SPOTS: ReadonlyArray<CSSProperties> = [
  { left: "3%", top: "9%" },
  { left: "5.5%", top: "34%" },
  { right: "3%", top: "12%" },
  { right: "5.5%", top: "40%" }
]

export function HeroScene({ stage }: { readonly stage: RefObject<HTMLDivElement | null> }) {
  const activity = useAgentActivity()
  const cardRefs = useRef<Array<HTMLDivElement | null>>([])
  return (
    <>
      <div className="absolute inset-0 -z-1 animate-[fade-in_1.4s_var(--ease-glide)_both]" style={sceneFade}>
        <LayerHero
          className="size-full"
          agents={AGENTS.length}
          chainLogos={CHAIN_LOGOS}
          origins={cardRefs}
          stage={stage}
          onFire={activity.onFire}
          onDecision={activity.onDecision}
        />
      </div>
      {activity.agents.map((state, i) => (
        <AgentCard
          key={state.name}
          ref={(card) => {
            cardRefs.current[i] = card
          }}
          index={i}
          state={state}
          className="absolute z-1 hidden animate-[drift_6s_ease-in-out_infinite] motion-reduce:animate-none min-[1360px]:block"
          style={{ ...CARD_SPOTS[i], animationDelay: `${i * -1.3}s` }}
        />
      ))}
      <ActivityLog
        entries={activity.log}
        className="absolute inset-x-5 bottom-0 h-[184px] sm:inset-x-[calc(50%-210px)] min-[1360px]:hidden"
      />
    </>
  )
}
