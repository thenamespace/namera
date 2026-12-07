import { useReducedMotion } from "@namera-ai/ui/hooks/use-reduced-motion"
import { cn } from "@namera-ai/ui/lib/cn"
import { NumberTicker } from "@namera-ai/ui/motion/number-ticker"
import { type ReactNode, useEffect, useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"
import { CopyToken } from "../../features/foundations/copy-token.tsx"

export const meta = {
  description: "Serif to announce, sans to label, Inter to read, mono for anything a machine wrote."
}

// Stacks as theme.css defines them. The first face is the licensed one; Domaine Display and ABC Favorit load here as
// dev-only trials, Commit Mono is not loaded, so Geist Mono renders.
const families = [
  {
    role: "Display",
    utility: "font-display",
    stack: ["Domaine Display", "Instrument Serif"],
    glyph: "Aa",
    note: "Trial in dev"
  },
  { role: "Sans", utility: "font-sans", stack: ["ABC Favorit", "Geist"], glyph: "Aa", note: "Trial in dev" },
  { role: "Body", utility: "font-body", stack: ["Inter"], glyph: "Aa", note: "Ships" },
  { role: "Mono", utility: "font-mono", stack: ["Commit Mono", "Geist Mono"], glyph: "0x", note: "Geist Mono renders" }
] as const

// The text-* tokens in theme.css: size / line height, letter spacing.
const scale = [
  { utility: "text-display-xl", spec: "96px / 1, -0.01em", face: "font-display", sample: "Keys that expire" },
  { utility: "text-display", spec: "76.8px / 1, -0.01em", face: "font-display", sample: "Revoke on every chain" },
  { utility: "text-section", spec: "56px / 1.2, -0.05em", face: "font-sans", sample: "Spend policies" },
  { utility: "text-heading", spec: "36px / 1.17, -0.045em", face: "font-sans", sample: "Session details" },
  { utility: "text-title", spec: "20px / 1.3, -0.015em", face: "font-sans font-medium", sample: "trading-agent" },
  { utility: "text-label", spec: "11px / 1, 0.08em", face: "font-mono uppercase", sample: "Policies" }
] as const

function Detail({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <figure className="m-0 grid grid-rows-[auto_1fr] overflow-hidden rounded-[20px] bg-ink-1 shadow-hairline">
      <figcaption className="border-b border-line-1 px-4 py-3 font-mono text-label text-fg-3 uppercase">
        {label}
      </figcaption>
      <div className="grid min-h-48 content-center gap-5 p-6">{children}</div>
    </figure>
  )
}

function useSpent() {
  const reduced = useReducedMotion()
  const [spent, setSpent] = useState(1184.5)
  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => setSpent((value) => value + Math.round(Math.random() * 1100) / 100), 1400)
    return () => clearInterval(id)
  }, [reduced])
  return spent
}

const usd = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function TypographyDemo() {
  const spent = useSpent()
  return (
    <div className="grid gap-20">
      <Preview>
        <div className="grid w-full gap-8 rounded-3xl bg-ink-1 px-6 py-10 shadow-hairline sm:px-10">
          <span className="font-mono text-label text-fg-3 uppercase">font-display, 400, italic</span>
          <p className="m-0 font-display text-[clamp(56px,10vw,120px)] leading-none tracking-[-0.01em] text-fg-1">
            Keys that <em>expire</em>.
          </p>
        </div>
      </Preview>

      <Preview label="Families" className="grid items-stretch grid-cols-2 gap-2 lg:grid-cols-4">
        {families.map((family) => (
          <div key={family.role} className="surface-card grid gap-6 rounded-2xl p-4">
            <span className="font-mono text-label text-fg-3 uppercase">{family.role}</span>
            <span className={cn(family.utility, "text-[56px] leading-none text-fg-1")}>{family.glyph}</span>
            <div className="grid gap-1.5">
              <span className="text-[13px] text-fg-1">
                {family.stack.map((face, i) => (
                  <span key={face}>
                    {i > 0 && <span className="text-fg-4">{", then "}</span>}
                    {face}
                  </span>
                ))}
              </span>
              <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                <CopyToken label={family.utility} />
                <span className="text-[11.5px] text-fg-4">{family.note}</span>
              </span>
            </div>
          </div>
        ))}
      </Preview>

      <Preview label="Scale" className="grid items-stretch gap-0 overflow-hidden rounded-[20px] shadow-hairline">
        {scale.map((step) => (
          <div
            key={step.utility}
            className="grid items-center gap-3 px-5 py-6 not-first:border-t not-first:border-line-1 md:grid-cols-[200px_1fr] md:gap-8"
          >
            <span className="grid content-start gap-1">
              <CopyToken label={step.utility} className="justify-self-start text-fg-1" />
              <span className="font-mono text-[11px] text-fg-4">{step.spec}</span>
            </span>
            <span className={cn(step.utility, step.face, "min-w-0 break-words text-fg-1")}>{step.sample}</span>
          </div>
        ))}
      </Preview>

      <Preview label="Details" className="grid items-stretch gap-3 md:grid-cols-2">
        <Detail label="tabular-nums">
          <div className="grid gap-1">
            <span className="font-mono text-label text-fg-4 uppercase">Proportional</span>
            <span className="font-sans text-[34px] leading-tight text-fg-1 [font-variant-numeric:proportional-nums]">
              {usd(spent)} <small className="text-[13px] text-fg-3">USDC</small>
            </span>
          </div>
          <div className="grid gap-1">
            <span className="font-mono text-label text-fg-4 uppercase">Tabular, NumberTicker</span>
            <span className="font-sans text-[34px] leading-tight text-fg-1">
              <NumberTicker value={spent} decimals={2} locale="en-US" />{" "}
              <small className="text-[13px] text-fg-3">USDC</small>
            </span>
          </div>
        </Detail>

        <Detail label="text-wrap: balance">
          <div className="grid grid-cols-2 gap-4">
            {(["text-wrap", "text-balance"] as const).map((wrap) => (
              <div key={wrap} className="grid content-start gap-2">
                <span className="font-mono text-label text-fg-4 uppercase">
                  {wrap === "text-wrap" ? "Default" : "Balance"}
                </span>
                <p className={cn(wrap, "m-0 max-w-[13ch] font-sans text-[19px] leading-snug text-fg-1")}>
                  Revoke the session key on every chain at once
                </p>
              </div>
            ))}
          </div>
        </Detail>

        <Detail label="Labels over values">
          {[
            ["Spend limit", "500.00 USDC a day", ""],
            ["Valid until", "13 Dec 2026, 09:41", ""],
            ["Signer", "0x7a3f…c91e", "font-mono text-[13px]"]
          ].map(([label, value, face]) => (
            <div
              key={label}
              className="flex items-baseline justify-between gap-4 border-b border-line-1 pb-3 last:border-0 last:pb-0"
            >
              <span className="font-mono text-label text-fg-3 uppercase">{label}</span>
              <span className={cn("text-sm text-fg-1 tabular-nums", face)}>{value}</span>
            </div>
          ))}
        </Detail>

        <Detail label="Mono for machine text">
          <div className="grid justify-items-center gap-2 font-mono text-[13px]">
            <span className="text-fg-1">nmr1_q8x2…f7kd</span>
            <span className="text-fg-3">0x7a3f5e…a04bc91e</span>
            <span className="text-fg-3">validUntil 1797148800</span>
          </div>
        </Detail>
      </Preview>
    </div>
  )
}
