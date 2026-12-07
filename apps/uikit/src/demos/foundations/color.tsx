import { Badge } from "@namera-ai/ui/components/ui/badge"
import { useCopy } from "@namera-ai/ui/hooks/use-copy"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowRightIcon, CheckIcon, CloseIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { Preview } from "../../features/docs/preview.tsx"
import { CopyToken } from "../../features/foundations/copy-token.tsx"

export const meta = {
  title: "Color",
  description: "A cool neutral ramp carries everything. Colour appears only when something happened."
}

const neutrals = [
  ["--ink-0", "Canvas"],
  ["--ink-1", "Card"],
  ["--ink-2", "Panel"],
  ["--ink-3", "Control"],
  ["--ink-4", "Control hover"],
  ["--ink-5", "Track"],
  ["--fg-4", "Faint"],
  ["--fg-3", "Muted"],
  ["--fg-2", "Body"],
  ["--fg-1", "Heading"]
] as const

const states = [
  { token: "--allow", tone: "allow", label: "Allowed", subject: "Transfer 120 USDC", detail: "policy passed" },
  { token: "--deny", tone: "deny", label: "Blocked", subject: "Transfer 80 USDC", detail: "over daily limit" },
  { token: "--active", tone: "active", label: "Active", subject: "trading-agent", detail: "expires in 6d 23h" },
  { token: "--warn", tone: "warn", label: "Expiring", subject: "research-agent", detail: "expires in 2h 14m" }
] as const

const lines = [
  ["--line-1", "Card edges, row dividers"],
  ["--line-2", "Controls, hairlines, floating panels"],
  ["--line-3", "Hover and emphasis"],
  ["--focus", "Keyboard focus ring"]
] as const

const tints = ["violet", "teal", "blue", "green", "red", "amber"] as const

const aliases = [
  ["--background", "--ink-0"],
  ["--card", "--ink-1"],
  ["--muted", "--ink-3"],
  ["--secondary", "--ink-4"],
  ["--primary", "#ffffff"],
  ["--muted-foreground", "--fg-3"],
  ["--border", "--line-2"],
  ["--destructive", "--deny"],
  ["--ring", "--active"]
] as const

const pairs = [
  ["--fg-1", "--ink-0"],
  ["--fg-1", "--ink-2"],
  ["--fg-2", "--ink-0"],
  ["--fg-2", "--ink-2"],
  ["--fg-3", "--ink-0"],
  ["--fg-4", "--ink-0"],
  ["--allow", "--ink-1"],
  ["--deny", "--ink-1"],
  ["--active", "--ink-1"],
  ["--warn", "--ink-1"]
] as const

const allTokens = [
  ...neutrals.map(([token]) => token),
  ...states.map((state) => state.token),
  ...lines.map(([token]) => token),
  ...tints.map((tint) => `--tint-${tint}`)
]

/** Reads the tokens from the live stylesheet, so the page shows exactly what theme.css defines. */
function readRootTokens(names: ReadonlyArray<string>): Readonly<Record<string, string>> {
  const css = getComputedStyle(document.documentElement)
  return Object.fromEntries(names.map((name) => [name, css.getPropertyValue(name).trim()]))
}

function luminance(hex: string) {
  const n = Number.parseInt(hex.slice(1), 16)
  const [r = 0, g = 0, b = 0] = [n >> 16, (n >> 8) & 255, n & 255].map((channel) => {
    const s = channel / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

const grade = (ratio: number) => ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA large" : "Decorative"

function Swatch({ token, role, value }: { readonly token: string; readonly role: string; readonly value: string }) {
  const { copied, copy } = useCopy()
  const light = value.startsWith("#") && luminance(value) > 0.18
  return (
    <button
      type="button"
      onClick={() => void copy(value)}
      aria-label={`Copy ${token} ${value}`}
      style={{ background: `var(${token})` }}
      className={cn(
        "grid h-32 cursor-pointer content-between rounded-xl p-3 text-left shadow-hairline",
        "transition-transform duration-(--duration-fast) ease-glide hover:-translate-y-0.5 focus-visible:focus-ring",
        light ? "text-ink-0" : "text-fg-1"
      )}
    >
      <span className="font-sans text-[13px] font-medium">{role}</span>
      <span className="grid gap-0.5 font-mono text-[11px]">
        <span className="opacity-60">{token}</span>
        <span>{copied ? "Copied" : value}</span>
      </span>
    </button>
  )
}

export default function ColorDemo() {
  const tokens = readRootTokens(allTokens)
  const hex = (token: string) => tokens[token] ?? ""

  return (
    <div className="grid gap-20">
      <Preview label="Neutrals" className="grid items-stretch grid-cols-2 gap-2 sm:grid-cols-5">
        {neutrals.map(([token, role]) => <Swatch key={token} token={token} role={role} value={hex(token)} />)}
      </Preview>

      <Preview label="State" className="grid items-stretch gap-3 md:grid-cols-2">
        {states.map((state) => (
          <div key={state.token} className="surface-card grid gap-4 rounded-2xl p-4">
            <div className="flex items-center gap-2.5">
              <span className="size-2.5 rounded-full" style={{ background: `var(${state.token})` }} />
              <span className="font-sans text-sm font-medium text-fg-1">{state.tone}</span>
              <CopyToken label={hex(state.token)} className="ml-auto" />
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-ink-1 px-3.5 py-3 shadow-hairline">
              <span className="text-[13px] text-fg-1">{state.subject}</span>
              <span className="truncate text-[13px] text-fg-3">{state.detail}</span>
              <Badge tone={state.tone} dot className="ml-auto">{state.label}</Badge>
            </div>
          </div>
        ))}
      </Preview>

      <Preview label="Lines" className="grid items-stretch grid-cols-2 gap-3 md:grid-cols-4">
        {lines.map(([token, use]) => (
          <div key={token} className="grid content-start gap-3">
            <div
              className="h-24 rounded-xl bg-ink-1"
              style={{ boxShadow: `inset 0 0 0 1px var(${token})` }}
            />
            <div className="grid gap-1 px-1">
              <CopyToken label={token} />
              <span className="text-[12.5px] text-fg-3">{use}</span>
            </div>
          </div>
        ))}
      </Preview>

      <Preview label="Object light" className="grid items-stretch grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tints.map((tint) => (
          <div key={tint} className="grid content-start gap-3">
            <div
              className="relative grid h-36 place-items-center overflow-hidden rounded-xl bg-ink-0 shadow-hairline"
              style={{
                backgroundImage:
                  `radial-gradient(60% 45% at 50% 72%, color-mix(in srgb, var(--tint-${tint}) 26%, transparent), transparent)`
              }}
            >
              <span
                className="size-12 rounded-[14px] bg-ink-3"
                style={{ boxShadow: `inset 0 -2px 0 var(--tint-${tint}), inset 0 0 0 1px var(--line-2)` }}
              />
            </div>
            <div className="grid gap-1 px-1">
              <span className="text-[13px] text-fg-1">{tint}</span>
              <CopyToken label={hex(`--tint-${tint}`)} />
            </div>
          </div>
        ))}
        <p className="col-span-full m-0 px-1 text-[13px] text-fg-3">
          Tints exist only as light in renders and glows, never as fills.
        </p>
      </Preview>

      <Preview label="Contrast" className="grid items-stretch gap-0 overflow-hidden rounded-2xl shadow-hairline">
        {pairs.map(([fg, bg]) => {
          const ratio = hex(fg) && hex(bg) ? contrast(hex(fg), hex(bg)) : 0
          const level = grade(ratio)
          return (
            <div
              key={fg + bg}
              className="flex items-center gap-4 px-3 py-2.5 not-first:border-t not-first:border-line-1"
            >
              <span
                className="grid size-9 shrink-0 place-items-center rounded-lg font-display text-lg shadow-hairline"
                style={{ color: `var(${fg})`, background: `var(${bg})` }}
              >
                Aa
              </span>
              <span className="min-w-0 flex-1 truncate font-mono text-[12px] text-fg-2">
                {fg} <span className="text-fg-4">on</span> {bg}
              </span>
              <span className="font-mono text-[12.5px] text-fg-1 tabular-nums">{ratio.toFixed(2)}</span>
              <Badge
                size="sm"
                tone={level === "Decorative" ? "muted" : level === "AA large" ? "warn" : "allow"}
                className="w-20 justify-center"
              >
                {level}
              </Badge>
            </div>
          )
        })}
      </Preview>

      <Preview label="Semantic names" className="grid items-stretch grid-cols-1 gap-x-8 sm:grid-cols-3">
        {aliases.map(([alias, target]) => (
          <div key={alias} className="flex items-center gap-3 border-b border-line-1 py-2.5">
            <span className="size-4 shrink-0 rounded-[5px] shadow-hairline" style={{ background: `var(${alias})` }} />
            <CopyToken label={alias} />
            <span className="ml-auto font-mono text-[11.5px] text-fg-4">{target}</span>
          </div>
        ))}
      </Preview>

      <Preview label="Colour only for state" className="grid items-stretch gap-3 md:grid-cols-2">
        <figure className="m-0 grid gap-3">
          <div className="grid h-52 place-items-center rounded-[20px] bg-ink-1 p-6 shadow-hairline">
            <div className="surface-card grid w-full max-w-[300px] gap-2 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <span className="font-sans text-sm font-medium text-fg-1">trading-agent</span>
                <Badge tone="allow" dot>Allowed</Badge>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[13px] text-fg-3">
                Transfer 120 USDC <Icon icon={ArrowRightIcon} size={12} /> 0x7a3f…c91e
              </span>
            </div>
          </div>
          <figcaption className="flex items-center gap-2 px-1 text-[13px] text-fg-2">
            <Icon icon={CheckIcon} size={14} className="text-allow" /> Neutral surface, one state colour
          </figcaption>
        </figure>
        <figure className="m-0 grid gap-3">
          <div className="grid h-52 place-items-center rounded-[20px] bg-ink-1 p-6 shadow-hairline">
            <div className="grid w-full max-w-[300px] gap-2 rounded-2xl bg-linear-to-br from-tint-violet/70 to-tint-blue/60 p-4 text-white">
              <div className="flex items-center justify-between">
                <span className="font-sans text-sm font-medium">trading-agent</span>
                <span className="rounded-full bg-linear-to-r from-tint-amber to-tint-red px-2 py-0.5 text-[11px] font-semibold">
                  Allowed
                </span>
              </div>
              <span className="text-[13px]">Transfer 120 USDC to 0x7a3f…c91e</span>
            </div>
          </div>
          <figcaption className="flex items-center gap-2 px-1 text-[13px] text-fg-2">
            <Icon icon={CloseIcon} size={14} className="text-deny" /> Tinted surfaces for decoration
          </figcaption>
        </figure>
      </Preview>
    </div>
  )
}
