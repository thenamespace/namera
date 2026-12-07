import { cn } from "@namera-ai/ui/lib/cn"
import type { Ref } from "react"
import { CHAINS } from "../chains.ts"
import { ACCOUNT_ZONES, AccountFace, AgentFace, Packet, PolicyFace, SEGMENT_W, ZONE_W } from "./iso-faces.tsx"
import { Callout, D, ink, project, silver, Slab, W, Z } from "./iso-geometry.tsx"
import { INNER, ORBIT_CENTRE, OrbitHalf, OUTER, useOrbits } from "./iso-orbit.tsx"

// Namera, drawn as a machine in isometric layers: your agents on top, Namera's policies in the middle, your account
// underneath, with its infrastructure and chains on rings around it. `stage` tells a scroll-driven story: 1 the agents
// alone, 2 Namera's policies (the agents fade back), 3 the account and its rings (the rest fades back), 4 everything.
// Pointers name what is in focus.

export type MachineStage = 1 | 2 | 3 | 4

/** The whole drawing, for a fixed frame (small screens); the scroll scene moves its own camera. */
export const FULL_VIEW = "-600 -300 1450 720"

const POLICY_NOTES: ReadonlyArray<readonly [title: string, body: string]> = [
  ["Spend limits", "Caps per transaction, day or week."],
  ["Allowed calls", "Only the contracts and functions you name."],
  ["Rate limits", "How often it can act."],
  ["Signing", "Which messages it may sign."],
  ["Custom", "Your own validation or execution policy."]
]

/** Opacity per stage (1 to 4) for each part: in focus, faded back, or not yet there. */
const LEVELS = {
  agents: [1, 0.16, 0.05, 1],
  policy: [0, 1, 0.08, 1],
  account: [0, 0, 1, 1],
  rings: [0, 0, 1, 1]
} as const

export interface IsoMachineProps {
  readonly stage?: MachineStage
  /** Turn the rings while they are shown. */
  readonly spin?: boolean
  readonly className?: string
  /** The svg, for a camera that moves its viewBox. */
  readonly ref?: Ref<SVGSVGElement>
}

export function IsoMachine({ className, ref, spin = false, stage = 4 }: IsoMachineProps) {
  const rings = useOrbits(spin && stage >= 3)
  // A part not yet in the story waits a little lower and fades in as it slides up into place.
  const part = (levels: readonly [number, number, number, number], rise: number) => {
    const opacity = levels[stage - 1] ?? 1
    const arrived = levels.slice(0, stage).some((level) => level > 0)
    return {
      className: "transition-[opacity,translate] duration-[900ms] ease-(--ease-glide)",
      opacity,
      style: { translate: arrived ? "0 0" : `0 ${rise}px` }
    }
  }
  const outerLeft = ORBIT_CENTRE[0] - OUTER.rx - 24
  const outerRight = ORBIT_CENTRE[0] + OUTER.rx + 24
  return (
    <svg
      ref={ref}
      viewBox={FULL_VIEW}
      role="img"
      aria-label="Your agents on top, Namera's policies in the middle, your smart account underneath, with passkeys, bundlers and paymasters on a ring around it and every chain it targets on an outer ring. Operations from an agent pass through the policies before they reach the account."
      className={cn("h-auto w-full", className)}
    >
      <g {...part(LEVELS.rings, 0)}>
        <OrbitHalf half="back" rings={rings} />
      </g>
      <g {...part(LEVELS.account, 70)}>
        <Slab z={Z.account} skin={ink}>
          <AccountFace />
        </Slab>
      </g>
      <g {...part([0, 0, 0.4, 1], 0)} className="motion-reduce:hidden">
        <g className="animate-[machine-allow-low_8s_linear_infinite]">
          <Packet tone="allow" />
        </g>
      </g>
      <g {...part(LEVELS.policy, 60)}>
        <Slab z={Z.policy} skin={silver}>
          <PolicyFace />
        </Slab>
      </g>
      <g {...part([0, 1, 0.3, 1], 0)} className="motion-reduce:hidden">
        <g className="animate-[machine-allow-high_8s_linear_infinite]">
          <Packet tone="allow" />
        </g>
        <g className="animate-[machine-deny_8s_linear_infinite]">
          <Packet tone="deny" />
        </g>
      </g>
      <g {...part(LEVELS.agents, 0)}>
        <Slab z={Z.agent} skin={ink}>
          <AgentFace />
        </Slab>
      </g>
      <g {...part(LEVELS.rings, 0)}>
        <OrbitHalf half="front" rings={rings} />
      </g>

      {/* 1: the agents. */}
      <Callout
        at={project(0, D, Z.agent)}
        side="left"
        title="Your agents"
        body="Each gets its own key, never yours."
        shown={stage === 1}
        size={15}
      />

      {/* 2: Namera, and a pointer per policy. */}
      <Callout
        at={project(W, 0, Z.policy)}
        side="right"
        title="Namera"
        body="Deny by default."
        shown={stage === 2}
        size={15}
      />
      {POLICY_NOTES.map(([title, body], i) => (
        <Callout
          key={title}
          at={project((i + 1) * SEGMENT_W + SEGMENT_W / 2, D, Z.policy)}
          side="left"
          textX={project(0, D, Z.policy)[0] - 40}
          title={title}
          body={body}
          shown={stage === 2}
          size={11}
        />
      ))}

      {/* 3: the account and its rings. */}
      {ACCOUNT_ZONES.map(([label, , x], i) => (
        <Callout
          key={label}
          at={project(x + ZONE_W / 2, D / 2, Z.account)}
          side={i === 0 ? "left" : "right"}
          textX={i === 0 ? outerLeft : outerRight}
          title={i === 0 ? "Smart account" : "Smart sessions"}
          body={i === 0 ? "Kernel 3.3, owned by your passkeys or keys." : "Holds each agent's key and its policies."}
          shown={stage === 3}
          size={15}
        />
      ))}
      <Callout
        at={[ORBIT_CENTRE[0] + INNER.rx * 0.2, ORBIT_CENTRE[1] - OUTER.ry]}
        side="right"
        textX={outerRight - 60}
        title={`${CHAINS.length} EVM chains`}
        body="Launching on six, with the rest to follow."
        shown={stage === 3}
        size={15}
      />

      {/* 4: everything, named once. */}
      <Callout
        at={project(0, D, Z.agent)}
        side="left"
        textX={outerLeft + 120}
        title="Your agents"
        body="Act with their own keys."
        shown={stage === 4}
        size={20}
      />
      <Callout
        at={project(W, 0, Z.policy)}
        side="right"
        textX={outerRight}
        title="Namera"
        body="Checks every operation."
        shown={stage === 4}
        size={20}
      />
      <Callout
        at={project(0, D, Z.account)}
        side="left"
        textX={outerLeft}
        title="Your account"
        body="Enforces it on-chain."
        shown={stage === 4}
        size={20}
      />
    </svg>
  )
}
