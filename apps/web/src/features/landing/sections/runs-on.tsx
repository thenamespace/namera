import { Section } from "../primitives.tsx"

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

// Official marks from each company's brand kit or site (public/logos/SOURCES.md).
const chains: ReadonlyArray<Logo> = [
  { name: "Base", file: "base", ratio: 1280 / 323.84, height: 22 },
  { name: "Ethereum", file: "ethereum", ratio: 1, height: 22, symbol: true },
  { name: "Arbitrum", file: "arbitrum", ratio: 30 / 32, height: 24, symbol: true },
  { name: "Optimism", file: "optimism", ratio: 1, height: 22, symbol: true }
]

const infrastructure: ReadonlyArray<Logo> = [
  { name: "Pimlico", file: "pimlico", ratio: 170 / 26, height: 17 },
  { name: "Alchemy", file: "alchemy", ratio: 1, height: 22, symbol: true },
  { name: "ZeroDev", file: "zerodev", ratio: 956 / 252, height: 24 },
  { name: "Candide", file: "candide", ratio: 1600 / 500, height: 34 },
  { name: "Etherspot", file: "etherspot", ratio: 301 / 114, height: 48 },
  { name: "Circle", file: "circle", ratio: 1, height: 22, symbol: true }
]

function LogoRow(
  { label, note, logos }: { readonly label: string; readonly note: string; readonly logos: ReadonlyArray<Logo> }
) {
  return (
    <div className="grid gap-5 md:grid-cols-[200px_minmax(0,1fr)] md:items-center">
      <div className="grid gap-1">
        <span className="font-mono text-label text-fg-3 uppercase">{label}</span>
        <span className="text-[13px] text-fg-4">{note}</span>
      </div>
      <ul className="m-0 flex list-none flex-wrap items-center gap-x-10 gap-y-6 p-0">
        {logos.map((logo) => (
          <li key={logo.name} className="flex items-center gap-2.5 opacity-80 transition-opacity hover:opacity-100">
            <img
              src={`/logos/${logo.file}.svg`}
              alt={logo.symbol === true ? "" : logo.name}
              width={Math.round(logo.height * logo.ratio)}
              height={logo.height}
              loading="lazy"
              decoding="async"
            />
            {logo.symbol === true && (
              <span className="font-sans text-[17px] font-medium tracking-[-0.02em] text-fg-1">{logo.name}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function RunsOn() {
  return (
    <Section aria-label="Runs on" className="grid gap-10 border-b border-line-1 py-16 md:py-20">
      <LogoRow label="Chains" note="Base mainnet; Ethereum, Arbitrum and OP testnets" logos={chains} />
      <div className="h-px bg-line-1" />
      <LogoRow label="Bundlers and paymasters" note="Tested live, plus any ERC-4337 bundler" logos={infrastructure} />
    </Section>
  )
}
