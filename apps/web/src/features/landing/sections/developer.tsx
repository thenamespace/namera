import { DryRun, StatusFeed } from "@namera-ai/ui/illustrations/dev-cards"
import { GlowCard } from "@namera-ai/ui/illustrations/glow-card"
import type { ReactNode } from "react"
import { MoreLink, Section, SectionTitle } from "../primitives.tsx"

interface FeatureProps {
  /** The SDK call the card shows, set in its header. */
  readonly api: string
  readonly title: string
  readonly body: string
  readonly href: string
  readonly children: ReactNode
}

function Feature({ api, body, children, href, title }: FeatureProps) {
  return (
    <GlowCard className="grid content-start">
      <div className="flex h-11 items-center justify-between border-b border-line-1 px-6">
        <span className="font-mono text-[12px] text-fg-2">{api}</span>
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-fg-4">
          <span className="size-1.5 animate-pulse rounded-full bg-allow motion-reduce:animate-none" />
          live
        </span>
      </div>
      <div className="min-h-[268px]">{children}</div>
      <div className="grid gap-2 border-t border-line-1 px-6 pt-5 pb-6">
        <h3 className="m-0 text-[17px] font-medium tracking-[-0.02em] text-fg-1">{title}</h3>
        <p className="m-0 max-w-[44ch] text-[14.5px] leading-relaxed text-fg-3">{body}</p>
        <MoreLink href={href} />
      </div>
    </GlowCard>
  )
}

export function Developer() {
  return (
    <Section data-section="developer" className="grid gap-14">
      <SectionTitle
        title="A first-class developer experience"
        lede="Every grant is plain data, every limit is readable, and every refusal tells you why."
      />
      <div className="grid gap-6 md:grid-cols-2">
        <Feature
          api="Grant.check"
          title="Dry-run before you send"
          body="Check calls against a grant before signing. You get the answer your account would give, with the reason."
          href="/docs/sdk/quickstart"
        >
          <DryRun />
        </Feature>
        <Feature
          api="Grant.watchStatus"
          title="Watch every grant"
          body="Stream a grant's status, usage and what is left of its limits, on every chain it runs on."
          href="/docs/sdk/quickstart"
        >
          <StatusFeed />
        </Feature>
      </div>
    </Section>
  )
}
