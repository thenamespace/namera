import { GlowCard } from "@namera-ai/ui/illustrations/glow-card"
import { Link } from "@tanstack/react-router"
import { Section } from "../primitives.tsx"

const FACTS = [
  ["Live on", "Base"],
  ["Agents trade", "Tokenized US stocks"],
  ["Limits", "Locked with Face ID"]
] as const

export function BuiltWith() {
  return (
    <Section className="grid gap-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="grid gap-3">
          <h2 className="m-0 text-[clamp(30px,3.4vw,44px)] leading-[1.06] font-medium tracking-[-0.045em] text-fg-1">
            Built with Namera
          </h2>
          <p className="m-0 max-w-[48ch] text-[16px] leading-relaxed text-fg-3">
            Products where agents move real money, inside limits their users set.
          </p>
        </div>
        <Link
          to="/ecosystem"
          className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-fg-2 transition-colors hover:text-fg-1"
        >
          See all projects
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">›</span>
        </Link>
      </div>
      <Link to="/ecosystem/$slug" params={{ slug: "bluechip" }} className="group block rounded-[20px] focus-ring">
        <GlowCard className="grid transition-colors duration-(--duration-base) group-hover:bg-[#0c0c0f] md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="grid place-items-center overflow-hidden bg-white">
            <img
              src="/ecosystem/bluechip/cover.webp"
              alt="bluechip: agents trade stocks, you set the limits"
              loading="lazy"
              decoding="async"
              width={1200}
              height={630}
              className="aspect-[1200/630] w-full object-contain transition-transform duration-700 ease-(--ease-glide) group-hover:scale-[1.015]"
            />
          </div>
          <div className="grid content-between gap-8 p-8">
            <div className="grid gap-3">
              <span className="text-[24px] font-medium tracking-[-0.03em] text-fg-1">bluechip</span>
              <p className="m-0 text-[15px] leading-relaxed text-fg-3">
                AI agents trade tokenized US stocks from your own account. Each agent works inside limits you set, and
                nothing moves outside them.
              </p>
            </div>
            <dl className="m-0 grid">
              {FACTS.map(([label, value], i) => (
                <div
                  key={label}
                  className={i > 0
                    ? "flex justify-between gap-4 border-t border-line-1 py-2.5"
                    : "flex justify-between gap-4 py-2.5"}
                >
                  <dt className="text-[13.5px] text-fg-3">{label}</dt>
                  <dd className="m-0 text-[13.5px] text-fg-1">{value}</dd>
                </div>
              ))}
            </dl>
            <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-fg-1">
              Read the story
              <span aria-hidden="true" className="text-fg-3 transition-transform group-hover:translate-x-0.5">›</span>
            </span>
          </div>
        </GlowCard>
      </Link>
    </Section>
  )
}
