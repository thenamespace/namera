import { Button } from "@namera-ai/ui/components/ui/button"
import { Link } from "@tanstack/react-router"
import { Section, SectionTitle } from "../primitives.tsx"

export function Ecosystem() {
  return (
    <Section className="grid gap-12">
      <SectionTitle title="Already in production" lede="Teams use Namera to let agents handle real money." />
      <Link
        to="/ecosystem/$slug"
        params={{ slug: "bluechip" }}
        className="group mx-auto grid w-full max-w-5xl overflow-hidden rounded-[22px] bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-1)] transition-shadow duration-(--duration-base) hover:shadow-[inset_0_0_0_1px_var(--line-3)] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]"
      >
        <img
          src="/ecosystem/bluechip/cover.webp"
          alt="bluechip: agents trade stocks, you set the limits"
          loading="lazy"
          decoding="async"
          width={1200}
          height={630}
          className="aspect-[1200/630] w-full object-cover"
        />
        <div className="grid content-center gap-4 p-7 sm:p-9">
          <span className="text-[24px] font-medium tracking-[-0.03em] text-fg-1">bluechip</span>
          <p className="m-0 text-[15px] leading-relaxed text-fg-2">
            AI agents trade tokenized US stocks from your own account. Each agent has its own limits: what it can buy,
            how much a day, how much it can lose in a week.
          </p>
          <span className="text-[14px] text-fg-1 underline decoration-line-3 underline-offset-4 group-hover:decoration-fg-1">
            Read the story
          </span>
        </div>
      </Link>
      <div className="flex justify-center">
        <Button variant="secondary" render={<Link to="/ecosystem" />}>Explore the ecosystem</Button>
      </div>
    </Section>
  )
}
