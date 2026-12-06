import { Link } from "@tanstack/react-router"
import { GlowCard, Section, SectionTitle } from "../primitives.tsx"

export function BuiltWith() {
  return (
    <Section className="grid gap-12">
      <SectionTitle
        title="Built with Namera"
        lede="Products where agents move real money, inside limits their users set."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Link to="/ecosystem/$slug" params={{ slug: "bluechip" }} className="group block">
          <GlowCard className="grid h-full transition-transform duration-(--duration-base) ease-glide group-hover:-translate-y-0.5 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <img
              src="/ecosystem/bluechip/cover.webp"
              alt="bluechip: agents trade stocks, you set the limits"
              loading="lazy"
              decoding="async"
              width={1200}
              height={630}
              className="aspect-[1200/630] h-full w-full object-cover"
            />
            <div className="grid content-center gap-3 p-7">
              <span className="font-mono text-label text-fg-4 uppercase">Trading, live on Base</span>
              <span className="text-[22px] font-medium tracking-[-0.03em] text-fg-1">bluechip</span>
              <p className="m-0 text-[14.5px] leading-relaxed text-fg-3">
                Agents trade tokenized US stocks from your own account, each with its own limits.
              </p>
            </div>
          </GlowCard>
        </Link>
        <a
          href="https://github.com/thenamespace/namera-core"
          aria-label="Add your project to the ecosystem"
          className="group block"
        >
          <GlowCard className="grid h-full content-center justify-items-start gap-3 p-7 transition-transform duration-(--duration-base) ease-glide group-hover:-translate-y-0.5">
            <span className="grid size-10 place-items-center rounded-xl bg-ink-3 text-[20px] text-fg-2 shadow-[inset_0_0_0_1px_var(--line-2)]">
              +
            </span>
            <span className="text-[18px] font-medium tracking-[-0.02em] text-fg-1">Your project here</span>
            <p className="m-0 text-[14.5px] leading-relaxed text-fg-3">
              Building with Namera? Open a pull request to add it to the ecosystem.
            </p>
          </GlowCard>
        </a>
      </div>
    </Section>
  )
}
