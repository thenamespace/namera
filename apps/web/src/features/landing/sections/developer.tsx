import type { ReactNode } from "react"
import { MoreLink, Section, SectionTitle } from "../primitives.tsx"
import { DryRun, StatusFeed } from "../ui/dev-cards.tsx"
import { Window } from "../ui/window.tsx"

function Feature(
  { title, body, href, children }: {
    readonly title: string
    readonly body: string
    readonly href: string
    readonly children: ReactNode
  }
) {
  return (
    <div className="grid content-start gap-6">
      <Window className="min-h-[248px]">{children}</Window>
      <div className="grid gap-2 px-1">
        <h3 className="m-0 text-[17px] font-medium tracking-[-0.02em] text-fg-1">{title}</h3>
        <p className="m-0 max-w-[46ch] text-[14.5px] leading-relaxed text-fg-3">{body}</p>
        <MoreLink href={href} />
      </div>
    </div>
  )
}

export function Developer() {
  return (
    <Section className="grid gap-14">
      <SectionTitle
        align="start"
        title="A first-class developer experience"
        lede="Built by engineers who ship agents. Every grant is plain data, every limit is readable, and every refusal tells you why."
      />
      <div className="grid gap-8 md:grid-cols-2">
        <Feature
          title="Dry-run before you send"
          body="Check calls against a grant before signing. You get the same answer your account would give, with the reason."
          href="/docs/quickstart"
        >
          <DryRun />
        </Feature>
        <Feature
          title="Watch every grant"
          body="Stream a grant's status, usage and remaining limits as they change, on every chain it runs on."
          href="/docs/quickstart"
        >
          <StatusFeed />
        </Feature>
      </div>
    </Section>
  )
}
