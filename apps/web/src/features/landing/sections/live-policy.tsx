import { lazy, Suspense } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Section, SectionHeader } from "../primitives.tsx"

// The card's motion libraries and the generative panel load as the section nears the viewport.
const AgentCard = lazy(() => import("../agent-card.tsx").then((module) => ({ default: module.AgentCard })))
const NoisePanel = lazy(() =>
  import("@namera-ai/ui/surfaces/noise-panel").then((module) => ({ default: module.NoisePanel }))
)

const panel = "grid min-h-[560px] place-items-center rounded-[28px] px-5 py-14"

export function LivePolicy() {
  return (
    <Section className="grid gap-12">
      <SectionHeader
        eyebrow="Enforced on-chain"
        title="Checked by your account, not trusted to the agent."
        lede="Every operation the agent sends is checked against each policy before it runs. A call over a limit never executes: it fails on chain, with the reason."
      />
      <LazyMount margin="400px" fallback={<div className={`${panel} bg-ink-0 shadow-hairline`} />}>
        <Suspense fallback={<div className={`${panel} bg-ink-0 shadow-hairline`} />}>
          <NoisePanel className={panel}>
            <AgentCard />
          </NoisePanel>
        </Suspense>
      </LazyMount>
    </Section>
  )
}
