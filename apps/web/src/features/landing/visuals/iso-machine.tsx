import { cn } from "@namera-ai/ui/lib/cn"
import type { Ref } from "react"
import { CHAINS } from "../chains.ts"
import { ACCOUNT_ZONES, AccountFace, AgentFace, PolicyFace, SEGMENT_W, ZONE_W } from "./iso-faces.tsx"
import { Callout, D, ink, project, silver, Slab, W, Z } from "./iso-geometry.tsx"
import { CHIPS, INNER, onRing, ORBIT_CENTRE, OrbitPart, OUTER, useOrbits } from "./iso-orbit.tsx"

// Namera, drawn as a machine in isometric layers: your agents on top, Namera's policies in the middle, your account
// underneath, with its infrastructure and its chains on two rings around it. `stage` tells a scroll-driven story, one
// part at a time: 1 the agents, 2 Namera's policies, 3 the account, 4 its infrastructure ring, 5 the chains ring,
// 6 everything. Parts out of the story are hidden; pointers name what is in focus.

export type MachineStage = 1 | 2 | 3 | 4 | 5 | 6

/** The whole drawing, for a fixed frame (small screens); the scroll scene moves its own camera. */
export const FULL_VIEW = "-620 -330 1440 760"

type Levels = readonly [number, number, number, number, number, number]

/** Opacity per stage (1 to 6) for each part. */
const LEVELS: Readonly<Record<"agents" | "policy" | "account" | "inner" | "outer", Levels>> = {
  agents: [1, 0, 0, 0, 0, 1],
  policy: [0, 1, 0, 0, 0, 1],
  account: [0, 0, 1, 1, 1, 1],
  inner: [0, 0, 0, 1, 1, 1],
  outer: [0, 0, 0, 0, 1, 1]
}

const POLICY_NOTES: ReadonlyArray<readonly [title: string, body: string]> = [
  ["Spend limits", "Caps per transaction, day or week."],
  ["Allowed calls", "Only the contracts and functions you name."],
  ["Rate limits", "How often it can act."],
  ["Signing", "Which messages it may sign."],
  ["Custom", "Your own validation or execution policy."]
]
/** Leader lengths for the policy pointers, varied so the labels don't line up in a column. */
const POLICY_REACH = [70, 110, 90, 60, 50] as const

const CHIP_NOTES: Readonly<Record<string, readonly [title: string, body: string]>> = {
  PASSKEY: ["Passkeys", "Own the account with Face ID or Touch ID."],
  BUNDLER: ["Bundlers", "Any ERC-4337 bundler sends its operations."],
  PAYMASTER: ["Paymasters", "Any paymaster can cover the gas."]
}

export interface IsoMachineProps {
  readonly stage?: MachineStage
  /** Turn the rings while the chains are shown. */
  readonly spin?: boolean
  readonly className?: string
  /** The svg, for a camera that moves its viewBox. */
  readonly ref?: Ref<SVGSVGElement>
}

export function IsoMachine({ className, ref, spin = false, stage = 6 }: IsoMachineProps) {
  const rings = useOrbits(spin && stage >= 5)
  // A plate fades in as it slides up into place, and fades out when the story moves on.
  const plate = (levels: Levels, rise: number) => {
    const arrived = levels.slice(0, stage).some((level) => level > 0)
    return {
      className: "transition-[opacity,translate] duration-[900ms] ease-(--ease-glide)",
      opacity: levels[stage - 1],
      style: { translate: arrived ? "0 0" : `0 ${rise}px` }
    }
  }
  // A ring grows out from the account as it appears.
  const ring = (levels: Levels) => ({
    className: "transition-[opacity,scale] duration-[1100ms] ease-(--ease-glide)",
    opacity: levels[stage - 1],
    style: {
      scale: levels.slice(0, stage).some((level) => level > 0) ? "1" : "0.82",
      transformOrigin: `${ORBIT_CENTRE[0]}px ${ORBIT_CENTRE[1]}px`
    }
  })
  return (
    <svg
      ref={ref}
      viewBox={FULL_VIEW}
      role="img"
      aria-label="Your agents on top, Namera's policies in the middle, your smart account underneath, with passkeys, bundlers and paymasters on a ring around it and every chain it targets on an outer ring. Operations from an agent pass through the policies before they reach the account."
      className={cn("h-auto w-full", className)}
    >
      <g {...ring(LEVELS.outer)}>
        <OrbitPart half="back" ring="outer" rings={rings} />
      </g>
      <g {...ring(LEVELS.inner)}>
        <OrbitPart half="back" ring="inner" rings={rings} />
      </g>
      <g {...plate(LEVELS.account, 70)}>
        <Slab z={Z.account} skin={ink}>
          <AccountFace />
        </Slab>
      </g>
      <g {...plate(LEVELS.policy, 60)}>
        <Slab z={Z.policy} skin={silver}>
          <PolicyFace />
        </Slab>
      </g>
      <g {...plate(LEVELS.agents, 50)}>
        <Slab z={Z.agent} skin={ink}>
          <AgentFace />
        </Slab>
      </g>
      <g {...ring(LEVELS.inner)}>
        <OrbitPart half="front" ring="inner" rings={rings} />
      </g>
      <g {...ring(LEVELS.outer)}>
        <OrbitPart half="front" ring="outer" rings={rings} />
      </g>

      {/* 1: the agents. */}
      <Callout
        at={project(0, D, Z.agent)}
        side="left"
        reach={40}
        title="Your agents"
        body="Each gets its own key, never yours."
        shown={stage === 1}
        size={10}
      />

      {/* 2: Namera, and a pointer per policy, alternating sides: front-edge points go left, back-edge points right. */}
      <Callout
        at={project(0, D / 2, Z.policy)}
        side="left"
        reach={90}
        title="Namera"
        body="Checks every operation. Deny by default."
        shown={stage === 2}
        size={10}
      />
      {POLICY_NOTES.map(([title, body], i) => {
        const x = (i + 1) * SEGMENT_W + SEGMENT_W / 2
        const left = i % 2 === 1
        return (
          <Callout
            key={title}
            at={left ? project(x, D, Z.policy) : project(x, 0, Z.policy)}
            side={left ? "left" : "right"}
            reach={POLICY_REACH[i] ?? 60}
            title={title}
            body={body}
            shown={stage === 2}
            size={8}
          />
        )
      })}

      {/* 3: the account. */}
      {/* Each pointer sits just inside its zone's outer corner: the left zone's left corner, the right zone's right. */}
      {ACCOUNT_ZONES.map(([label, , x], i) => (
        <Callout
          key={label}
          at={i === 0 ? project(x + 10, D - 34, Z.account) : project(x + ZONE_W - 10, 34, Z.account)}
          side={i === 0 ? "left" : "right"}
          reach={110}
          title={i === 0 ? "Smart account" : "Smart sessions"}
          body={i === 0 ? "Kernel 3.3, owned by your passkeys or keys." : "Holds each agent's key and its policies."}
          shown={stage === 3}
          size={10}
        />
      ))}

      {/* 4: its infrastructure, a pointer per chip (the rings hold still until the chains arrive). */}
      {CHIPS.map(([label, , angle]) => {
        const [x, y] = onRing(INNER, angle)
        const [title, body] = CHIP_NOTES[label] ?? [label, ""]
        const left = x < ORBIT_CENTRE[0]
        // The chip's top face reaches about 34 units out to each side, its outer corners 7.5 units off its centre line.
        return (
          <Callout
            key={label}
            at={left ? [x - 30, y - 6.5] : [x + 30, y + 6.5]}
            side={left ? "left" : "right"}
            reach={left ? 70 : 90}
            title={title}
            body={body}
            shown={stage === 4}
            size={11}
          />
        )
      })}

      {/* 5: the chains. */}
      <Callout
        at={onRing(OUTER, -62)}
        side="right"
        reach={90}
        title={`${CHAINS.length} EVM chains`}
        body="From Ethereum and Base to Monad and Sonic."
        shown={stage === 5}
        size={14}
      />

      {/* 6: everything, named once, sides alternating. */}
      <Callout
        at={project(0, D, Z.agent)}
        side="left"
        reach={160}
        title="Your agents"
        body="Act with their own keys."
        shown={stage === 6}
        size={14}
      />
      <Callout
        at={project(W, 0, Z.policy)}
        side="right"
        reach={230}
        title="Namera"
        body="Checks every operation."
        shown={stage === 6}
        size={14}
      />
      <Callout
        at={project(0, D, Z.account)}
        side="left"
        reach={250}
        title="Your account"
        body="Enforces it on-chain."
        shown={stage === 6}
        size={14}
      />
    </svg>
  )
}
