import { LayerHero } from "@namera-ai/ui/three/layer-hero"
import { type RefObject, useRef } from "react"
import { AgentCursor } from "./agent-cursor.tsx"
import { ActivityLog, AGENTS, useAgentActivity } from "./hero-activity.tsx"

/* Everything in the hero that moves: the render behind the copy, the agents' cursors around it, and the decision log
   for screens too narrow for the cursors. Loaded lazily with the render, so none of it weighs on the first paint. */

/** The chains Namera supports or is scanning for support (research/reports, chain support scan), printed on the
    render's chain plate. Launch chains first. */
const CHAIN_LOGOS = [
  "ethereum",
  "base",
  "arbitrum-one",
  "optimism",
  "polygon",
  "avalanche",
  "binance-smart-chain",
  "unichain",
  "celo",
  "gnosis",
  "world",
  "hyper-evm",
  "mantle",
  "ink",
  "linea",
  "berachain",
  "scroll",
  "monad",
  "sonic",
  "tempo",
  "mega-eth",
  "robinhood",
  "arc",
  "plasma",
  "sei-network",
  "lisk",
  "soneium",
  "katana",
  "apechain",
  "arbitrum-nova",
  "bob",
  "mode",
  "abstract",
  "zksync",
  "fraxtal"
].map((chain) => `/logos/chains/${chain}.svg`)

// Fade the render in at the top; the chain plate sits just above the bottom edge, so that stays sharp.
const sceneFade = { maskImage: "linear-gradient(180deg, transparent, #000 12%)" } as const

export function HeroScene({ stage }: { readonly stage: RefObject<HTMLDivElement | null> }) {
  const activity = useAgentActivity()
  const tips = useRef<Array<HTMLSpanElement | null>>([])
  return (
    <>
      <div className="absolute inset-0 -z-1 animate-[fade-in_1.4s_var(--ease-glide)_both]" style={sceneFade}>
        <LayerHero
          className="size-full"
          agents={AGENTS.length}
          chainLogos={CHAIN_LOGOS}
          origins={tips}
          stage={stage}
          onFire={activity.onFire}
          onDecision={activity.onDecision}
        />
      </div>
      {activity.agents.map((state, i) => (
        <AgentCursor
          key={state.name}
          ref={(tip) => {
            tips.current[i] = tip
          }}
          index={i}
          state={state}
        />
      ))}
      <ActivityLog
        entries={activity.log}
        className="absolute inset-x-5 bottom-0 h-[184px] sm:inset-x-[calc(50%-210px)] min-[1320px]:hidden"
      />
    </>
  )
}
