import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Section, SectionTitle } from "../primitives.tsx"

// The highlighted code (shiki) loads as the section nears the viewport.
const CodeBlock = lazy(() => import("@namera-ai/ui/code/code-block").then((module) => ({ default: module.CodeBlock })))

const code = `import { Grant, Policy, Session, SessionKey } from "@namera-ai/sdk"

// You: what the agent may do
const session = Session.from({
  signer: SessionKey.ecdsa(agentAddress),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [shop] }),
    Policy.spend({ token: USDC, amount: 200_000000n, period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})
const grant = await Grant.create({ account, session })

// The agent: a viem account that can only do that
const agent = await Grant.toAccount(client, { grant, signer: agentKey })`

const runtimes = ["viem", "wagmi", "Effect", "Node", "Bun", "Deno", "Workers", "Browsers"]

const frame = "min-h-[460px] rounded-[20px] bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-1)]"

export function Code() {
  return (
    <Section id="code" className="grid gap-12">
      <SectionTitle
        title="Add it in an afternoon"
        lede="A TypeScript SDK built on viem. Your bundler, paymaster and wallet code keep working."
      />
      <ul className="m-0 flex list-none flex-wrap justify-center gap-2 p-0">
        {runtimes.map((runtime) => (
          <li
            key={runtime}
            className="rounded-full bg-ink-2 px-3.5 py-1.5 text-[13px] text-fg-2 shadow-[inset_0_0_0_1px_var(--line-1)]"
          >
            {runtime}
          </li>
        ))}
      </ul>
      <div className="mx-auto w-full max-w-4xl">
        <LazyMount margin="400px" fallback={<div className={frame} />}>
          <Suspense fallback={<div className={frame} />}>
            <CodeBlock code={code} lang="ts" title="agent.ts" />
          </Suspense>
        </LazyMount>
      </div>
      <div className="flex justify-center">
        <Button variant="secondary" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
          Read the quickstart
        </Button>
      </div>
    </Section>
  )
}
