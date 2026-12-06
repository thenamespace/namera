import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { Section, SectionHeader } from "../primitives.tsx"

export function Ecosystem() {
  return (
    <Section className="grid gap-12">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeader
          eyebrow="Ecosystem"
          title="Built on Namera."
          lede="Products whose agents act inside Namera sessions, with the policies they use."
        />
        <Button variant="secondary" render={<Link to="/ecosystem" />}>See the ecosystem</Button>
      </div>
      <Link
        to="/ecosystem/$slug"
        params={{ slug: "bluechip" }}
        className="group grid overflow-hidden rounded-[22px] bg-ink-0 shadow-[inset_0_0_0_1px_var(--line-1)] transition-shadow duration-(--duration-base) hover:shadow-[inset_0_0_0_1px_var(--line-3)] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]"
      >
        <img
          src="/ecosystem/bluechip/cover.webp"
          alt="bluechip: agents trade tokenized stocks inside limits Base enforces"
          loading="lazy"
          decoding="async"
          width={1200}
          height={630}
          className="aspect-[1200/630] w-full border-b border-line-1 object-cover lg:border-r lg:border-b-0"
        />
        <div className="grid content-center gap-4 p-6 sm:p-8">
          <span className="font-mono text-label text-fg-4 uppercase">Trading · live on Base</span>
          <span className="font-sans text-[26px] font-medium tracking-[-0.03em] text-fg-1">bluechip</span>
          <p className="m-0 text-[15px] leading-relaxed text-fg-2">
            AI agents trade tokenized US stocks from your own smart account. Each agent is a session key with its own
            rules: what it may trade, how much a day, a weekly loss limit.
          </p>
          <span className="font-mono text-[12px] text-fg-3">call · gas · rateLimit · signTypedData · execution</span>
        </div>
      </Link>
    </Section>
  )
}
