import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowRightIcon, CheckIcon, CopyIcon } from "@namera-ai/ui/icons/set"
import type { LayerDecision } from "@namera-ai/ui/three/layer-hero"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense, useCallback, useRef, useState } from "react"
import { setupPrompt } from "../copy.ts"
import { LazyMount } from "../lazy-mount.tsx"
import { Display } from "../primitives.tsx"

// The render (three.js and postprocessing) loads once the page is idle; the box it fills is sized up front.
const LayerHero = lazy(() => import("@namera-ai/ui/three/layer-hero").then((module) => ({ default: module.LayerHero })))

function SetupPromptButton() {
  const [copied, setCopied] = useState(false)
  return (
    <Button
      variant="ghost"
      size="lg"
      onClick={() => {
        void navigator.clipboard.writeText(setupPrompt).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1600)
        })
      }}
    >
      <Icon icon={copied ? CheckIcon : CopyIcon} size={15} className={copied ? "text-allow" : undefined} />
      {copied ? "Prompt copied" : "Setup prompt"}
    </Button>
  )
}

const ALLOWED = ["Pay shop.eth 25 USDC", "Swap 40 USDC for ETH", "Pay acme.eth 120 USDC", "Renew api.dev 9 USDC"]
const REFUSED = [
  ["Send 900 USDC", "over the daily limit"],
  ["Approve unlimited USDC", "no rule allows it"],
  ["Pay stranger.eth 40 USDC", "not an allowed recipient"]
] as const

interface FeedEntry {
  readonly id: number
  readonly allowed: boolean
  readonly action: string
  readonly reason: string
}

/** The latest decisions from the render, at a pace you can read. */
function useDecisionFeed() {
  const [entries, setEntries] = useState<ReadonlyArray<FeedEntry>>([])
  const last = useRef(0)
  const count = useRef(0)
  const onDecision = useCallback((decision: LayerDecision) => {
    const now = performance.now()
    if (now - last.current < 1500) return
    last.current = now
    const n = count.current++
    const allowed = decision === "allowed"
    const refused = REFUSED[n % REFUSED.length] ?? REFUSED[0]
    const entry: FeedEntry = allowed ?
      { id: n, allowed, action: ALLOWED[n % ALLOWED.length] ?? "", reason: "within limits" } :
      { id: n, allowed, action: refused[0], reason: refused[1] }
    setEntries((current) => [entry, ...current].slice(0, 3))
  }, [])
  return [entries, onDecision] as const
}

function DecisionFeed({ entries }: { readonly entries: ReadonlyArray<FeedEntry> }) {
  return (
    <ol
      aria-hidden="true"
      className="pointer-events-none absolute right-8 bottom-10 m-0 hidden w-[300px] list-none gap-1.5 p-0 lg:grid"
    >
      {entries.map((entry, i) => (
        <li
          key={entry.id}
          className="flex items-center gap-2.5 rounded-xl border border-line-1 bg-ink-1 px-3 py-2 font-mono text-[11.5px] transition-opacity duration-500 animate-[rise_.5s_var(--ease-glide)_both]"
          style={{ opacity: 1 - i * 0.3 }}
        >
          <span className={entry.allowed ? "size-1.5 rounded-full bg-allow" : "size-1.5 rounded-full bg-deny"} />
          <span className="truncate text-fg-1">{entry.action}</span>
          <span className={entry.allowed ? "ml-auto shrink-0 text-fg-3" : "ml-auto shrink-0 text-deny"}>
            {entry.allowed ? "Allowed" : "Refused"}
          </span>
        </li>
      ))}
    </ol>
  )
}

export function Hero() {
  const [entries, onDecision] = useDecisionFeed()
  return (
    <section className="relative isolate overflow-hidden">
      <div className="relative z-1 mx-auto grid max-w-5xl justify-items-center gap-7 px-5 pt-16 text-center sm:px-8 lg:pt-20">
        <Link
          to="/docs/$"
          params={{ _splat: "quickstart" }}
          className="group inline-flex items-center gap-2 rounded-full border border-line-1 bg-ink-1 py-1 pr-2.5 pl-3 text-[13px] text-fg-2 no-underline transition-colors hover:text-fg-1 focus-ring"
        >
          <span className="size-1.5 rounded-full bg-[#9d8cff]" />
          Namera v2 release candidate
          <Icon icon={ArrowRightIcon} size={14} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Display as="h1" className="text-[clamp(44px,6vw,84px)] leading-[1.02]">
          The permission layer <br className="max-sm:hidden" />
          <em>for</em> your wallet
        </Display>
        <p className="m-0 max-w-[48ch] text-[18px] leading-relaxed text-fg-2">
          Let AI agents spend from your wallet within limits you set: how much, on what, and for how long. Enforced
          on-chain by your smart account.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button variant="primary" size="lg" render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}>
            Get started
          </Button>
          <SetupPromptButton />
        </div>
      </div>
      <div className="relative mt-2 h-[340px] w-full sm:h-[440px] lg:h-[560px]">
        <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_60%,transparent)]">
          <LazyMount className="absolute inset-0" margin="0px">
            <Suspense fallback={null}>
              <LayerHero className="size-full animate-[fade-in_1.4s_var(--ease-glide)_both]" onDecision={onDecision} />
            </Suspense>
          </LazyMount>
        </div>
        <DecisionFeed entries={entries} />
      </div>
    </section>
  )
}
