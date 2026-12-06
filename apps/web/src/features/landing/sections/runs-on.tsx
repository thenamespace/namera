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

export function RunsOn() {
  return (
    <section aria-label="Works with" className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8">
      <p className="m-0 text-center text-[15px] text-fg-3">Works with the chains and infrastructure you already use</p>
      <ul className="m-0 grid list-none grid-cols-2 items-center justify-items-center gap-x-6 gap-y-10 p-0 sm:grid-cols-3 lg:grid-cols-5">
        {logos.map((logo) => (
          <li key={logo.name} className="flex h-10 items-center gap-2.5">
            <img
              src={`/logos/${logo.file}.svg`}
              alt={logo.symbol === true ? "" : logo.name}
              width={Math.round(logo.height * logo.ratio)}
              height={logo.height}
              loading="lazy"
              decoding="async"
            />
            {logo.symbol === true && (
              <span className="font-sans text-[18px] font-medium tracking-[-0.02em] text-fg-1">{logo.name}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
