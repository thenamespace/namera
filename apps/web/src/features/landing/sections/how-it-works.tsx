import { lazy, Suspense } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Section, SectionHeader } from "../primitives.tsx"

// The exploded stack is WebGL with postprocessing: it loads when the section nears the viewport.
const PermissionStack = lazy(() =>
  import("@namera-ai/ui/three/permission-stack").then((module) => ({ default: module.PermissionStack }))
)

const steps = [
  ["Session key", "The agent holds its own key. It never sees yours."],
  ["Policies", "Deny by default: the calls it may make, how much, how often."],
  ["Smart Sessions", "An ERC-7579 validator on your account checks every operation."],
  ["Your account", "Kernel 3.3. Nothing runs unless every policy passes."]
] as const

export function HowItWorks() {
  return (
    <Section id="how-it-works" className="grid gap-14">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
        <SectionHeader
          eyebrow="How it works"
          title="Four layers between an agent and your money."
          lede="Scroll through one operation: a 25 USDC transfer passes every layer; a 900 USDC transfer stops at the policy."
        />
        <ol className="m-0 grid list-none gap-px p-0 sm:grid-cols-2">
          {steps.map(([name, body], index) => (
            <li key={name} className="grid gap-1 border-t border-line-1 py-4 pr-4">
              <span className="font-mono text-[11px] text-fg-4">0{index + 1}</span>
              <span className="text-[15px] font-medium text-fg-1">{name}</span>
              <span className="text-sm leading-relaxed text-fg-3">{body}</span>
            </li>
          ))}
        </ol>
      </div>
      <LazyMount
        margin="600px"
        fallback={<div className="h-[340vh] rounded-[28px] bg-ink-0 shadow-hairline" />}
      >
        <Suspense fallback={<div className="h-[340vh] rounded-[28px] bg-ink-0 shadow-hairline" />}>
          <PermissionStack />
        </Suspense>
      </LazyMount>
    </Section>
  )
}
