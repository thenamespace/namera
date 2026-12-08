import { chainLogo } from "@namera-ai/ui/assets/logos"
import { Link } from "@tanstack/react-router"

interface Logo {
  readonly name: string
  readonly src: string
  /** Width over height of the SVG's viewBox. */
  readonly ratio: number
  /** Rendered height in px, tuned so marks of different shapes read at one size. */
  readonly height: number
  /** A symbol without a wordmark: the name is set beside it. */
  readonly symbol?: boolean
  /** Already drawn in white; the others are flattened to white. */
  readonly white?: boolean
}

// Two rows: the main chains, then the bundlers and paymasters. Every mark is drawn white, so the row reads as one
// set (public/logos/SOURCES.md and the kit's assets/SOURCES.md have where each comes from).
const logos: ReadonlyArray<Logo> = [
  { name: "Ethereum", src: chainLogo("ethereum"), ratio: 1, height: 26, symbol: true },
  { name: "Base", src: chainLogo("base"), ratio: 1, height: 24, symbol: true },
  { name: "Arbitrum", src: chainLogo("arbitrum-one"), ratio: 1, height: 26, symbol: true },
  { name: "Optimism", src: chainLogo("optimism"), ratio: 1, height: 26, symbol: true },
  { name: "Polygon", src: chainLogo("polygon"), ratio: 1, height: 26, symbol: true },
  { name: "Avalanche", src: chainLogo("avalanche"), ratio: 1, height: 26, symbol: true },
  { name: "Pimlico", src: "/logos/pimlico.svg", ratio: 170 / 26, height: 19 },
  { name: "Alchemy", src: "/logos/alchemy.svg", ratio: 1, height: 24, symbol: true },
  { name: "ZeroDev", src: "/logos/zerodev.svg", ratio: 956 / 252, height: 27 },
  { name: "Candide", src: "/logos/candide-mono.svg", ratio: 1600 / 500, height: 40, white: true },
  { name: "Etherspot", src: "/logos/etherspot-mono.svg", ratio: 301 / 114, height: 50, white: true },
  { name: "Circle", src: "/logos/circle.svg", ratio: 1, height: 24, symbol: true }
]

export function Logos() {
  return (
    <section data-section="logos" aria-label="Works with" className="px-5 py-20 sm:px-8 md:py-28">
      <div className="relative mx-auto grid max-w-6xl justify-items-center gap-14 pt-24">
        {/* An open frame: a top edge with rounded corners that fades down its sides, lit at the centre. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-56 rounded-t-[44px] border-x border-t border-white/10 [mask-image:linear-gradient(180deg,#000_20%,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-px w-[46%] -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.45),transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-44 w-[52%] -translate-x-1/2 bg-[radial-gradient(50%_100%_at_50%_0%,rgb(255_255_255/0.07),transparent)]"
        />
        <p className="relative m-0 text-center text-[16px] leading-relaxed text-fg-2">
          Works with the chains, bundlers and paymasters
          <br className="max-sm:hidden" /> you already use.
        </p>
        <ul className="relative m-0 grid w-full max-w-5xl list-none grid-cols-2 items-center justify-items-center gap-x-6 gap-y-12 p-0 sm:grid-cols-3 lg:grid-cols-6">
          {logos.map((logo) => (
            <li
              key={logo.name}
              className="flex h-10 items-center gap-2.5 opacity-85 transition-opacity hover:opacity-100"
            >
              <img
                src={logo.src}
                alt={logo.symbol === true ? "" : logo.name}
                width={Math.round(logo.height * logo.ratio)}
                height={logo.height}
                loading="lazy"
                decoding="async"
                className={logo.white === true ? undefined : "brightness-0 invert"}
              />
              {logo.symbol === true && (
                <span className="text-[19px] font-semibold tracking-[-0.02em] text-white">{logo.name}</span>
              )}
            </li>
          ))}
        </ul>
        <Link
          to="/ecosystem"
          className="group relative inline-flex items-center gap-1.5 text-[14px] font-medium text-fg-2 transition-colors hover:text-fg-1"
        >
          Explore the ecosystem
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">›</span>
        </Link>
      </div>
    </section>
  )
}
