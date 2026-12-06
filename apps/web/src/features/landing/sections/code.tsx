import { cn } from "@namera-ai/ui/lib/cn"
import { lazy, Suspense, useState } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Section, SectionHeader } from "../primitives.tsx"

// The animated code (shiki and magic-move) loads as the section nears the viewport.
const MagicMove = lazy(() => import("@namera-ai/ui/code/magic-move").then((module) => ({ default: module.MagicMove })))

const codeFrame = "min-h-[430px] rounded-[20px] bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-1)]"

const session = `import { Policy, Session, SessionKey } from "@namera-ai/sdk"

const session = Session.from({
  signer: SessionKey.ecdsa(agentAddress),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [merchant] }),
    Policy.spend({ token: USDC, amount: 100_000000n, period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})`

const grant = `${session}

// The owner signs. Nothing is sent on chain.
const grant = await Grant.create({ account, session })
const token = Grant.serialize(grant, { format: "token" })`

const agent = `${grant}

// The agent: a viem smart account, signed by its session key.
const agent = await Grant.toAccount(client, { grant: Grant.parse(token), signer })
await bundler.sendUserOperation({ account: agent, calls: [pay(merchant, 25_000000n)] })`

const revoke = `${agent}

// One owner operation removes the session, on every chain.
await Grant.revoke([ownerOnBase, ownerOnOptimism], { grant })`

const steps = [
  { label: "Session", code: session },
  { label: "Grant", code: grant },
  { label: "Agent", code: agent },
  { label: "Revoke", code: revoke }
]

type Line = readonly [tone: "fg" | "allow" | "deny" | "dim", text: string]

// What a terminal would print at each step.
const output: ReadonlyArray<ReadonlyArray<Line>> = [
  [["dim", "› Session.validate(session)"], ["allow", "ok · 3 policies · deny by default"], [
    "dim",
    "  transfer USDC → merchant"
  ], ["dim", "  100 USDC a day · 0.01 ETH of gas a day"]],
  [["dim", "› Grant.create({ account, session })"], ["allow", "signed by the owner · nothing sent"], [
    "fg",
    "nmr1_4Fq…x9Ue (612 bytes)"
  ]],
  [
    ["dim", "› transfer 25 USDC → merchant"],
    ["allow", "allowed · session enabled on Base · 0x5e1c…a0b2"],
    ["dim", "› transfer 900 USDC → merchant"],
    ["deny", "PolicyViolationError: SpendLimitExceeded"],
    ["dim", "  75 USDC left today · resets at 00:00 UTC"]
  ],
  [["dim", "› Grant.revoke(…)"], ["allow", "revoked on Base · revoked on Optimism"], [
    "dim",
    "› transfer 1 USDC → merchant"
  ], ["deny", "PolicyViolationError: SessionRevoked"]]
]

const toneClass = { fg: "text-fg-1", allow: "text-allow", deny: "text-deny", dim: "text-fg-3" } as const

export function Code() {
  const [step, setStep] = useState(0)
  return (
    <Section id="code" className="grid gap-12">
      <SectionHeader
        eyebrow="The SDK"
        title="Four calls from a policy to a revoked key."
        lede="Built on viem: the agent is a viem smart account, so your bundler, paymaster and wagmi code work unchanged. Effect users get the same API returning Effects."
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <LazyMount margin="400px" fallback={<div className={codeFrame} />}>
          <Suspense fallback={<div className={codeFrame} />}>
            <MagicMove steps={steps} title="agent.ts" onStepChange={setStep} className="min-h-[430px]" />
          </Suspense>
        </LazyMount>
        <div
          aria-live="polite"
          className="grid content-start gap-2 rounded-[20px] bg-ink-1 p-5 font-mono text-[12.5px] leading-relaxed shadow-[inset_0_0_0_1px_var(--line-1)]"
        >
          <span className="mb-2 font-mono text-label text-fg-4 uppercase">Output</span>
          {(output[step] ?? []).map(([tone, text], index) => (
            <span
              key={`${step}-${text}`}
              className={cn("animate-[line-in_0.4s_var(--ease-glide)_both] whitespace-pre-wrap", toneClass[tone])}
              style={{ animationDelay: `${index * 90}ms` }}
            >
              {text}
            </span>
          ))}
        </div>
      </div>
    </Section>
  )
}
