import { Link } from "@tanstack/react-router"
import { GlowCard } from "../primitives.tsx"

interface Logo {
  readonly name: string
  readonly file: string
  /** Width over height of the SVG's viewBox. */
  readonly ratio: number
  /** Rendered height in px, tuned so marks of different shapes read at one size. */
  readonly height: number
  /** A symbol without a wordmark: the name is set beside it. */
  readonly symbol?: boolean
}

// Official marks, in their own colours where they have them (public/logos/SOURCES.md).
const logos: ReadonlyArray<Logo> = [
  { name: "Base", file: "base", ratio: 1280 / 323.84, height: 24 },
  { name: "Ethereum", file: "ethereum", ratio: 1, height: 24, symbol: true },
  { name: "Arbitrum", file: "arbitrum", ratio: 1080 / 1218.5, height: 28, symbol: true },
  { name: "Optimism", file: "optimism", ratio: 1, height: 24, symbol: true },
  { name: "Pimlico", file: "pimlico", ratio: 170 / 26, height: 18 },
  { name: "Alchemy", file: "alchemy", ratio: 1, height: 24, symbol: true },
  { name: "ZeroDev", file: "zerodev", ratio: 956 / 252, height: 26 },
  { name: "Candide", file: "candide", ratio: 1600 / 500, height: 38 },
  { name: "Etherspot", file: "etherspot", ratio: 301 / 114, height: 50 },
  { name: "Circle", file: "circle", ratio: 1, height: 24, symbol: true }
]

export function Logos() {
  return (
    <section aria-label="Works with" className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <GlowCard className="grid justify-items-center gap-10 px-6 py-14 sm:px-12">
        <p className="m-0 text-center text-[15px] leading-relaxed text-fg-2">
          Works with the chains, bundlers and paymasters
          <br className="max-sm:hidden" /> you already use.
        </p>
        <ul className="m-0 grid w-full list-none grid-cols-2 items-center justify-items-center gap-x-6 gap-y-10 p-0 sm:grid-cols-3 lg:grid-cols-5">
          {logos.map((logo) => (
            <li
              key={logo.name}
              className="flex h-10 items-center gap-2.5 opacity-90 transition-opacity hover:opacity-100"
            >
              <img
                src={`/logos/${logo.file}.svg`}
                alt={logo.symbol === true ? "" : logo.name}
                width={Math.round(logo.height * logo.ratio)}
                height={logo.height}
                loading="lazy"
                decoding="async"
              />
              {logo.symbol === true && (
                <span className="text-[18px] font-medium tracking-[-0.02em] text-fg-1">{logo.name}</span>
              )}
            </li>
          ))}
        </ul>
        <Link to="/ecosystem" className="group inline-flex items-center gap-1 text-[14px] text-fg-1">
          Explore the ecosystem
          <span aria-hidden="true" className="text-fg-3 transition-transform group-hover:translate-x-0.5">›</span>
        </Link>
      </GlowCard>
    </section>
  )
}
