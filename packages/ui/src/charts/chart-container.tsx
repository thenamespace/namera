import type { ChartTheme } from "@tanstack/charts"
import type { ComponentProps, CSSProperties, ReactNode } from "react"
import { cn } from "../lib/cn.ts"

/**
 * Scene defaults for every Namera chart: white data, faint grid, four greys for categories. Colour is never a
 * series identity; `allow` and `deny` are set per mark where they report an outcome.
 */
export const chartTheme: Partial<ChartTheme> = {
  foreground: "var(--fg-1)",
  muted: "var(--fg-4)",
  grid: "rgb(255 255 255 / 0.06)",
  background: "transparent",
  palette: ["var(--ts-chart-1)", "var(--ts-chart-2)", "var(--ts-chart-3)", "var(--ts-chart-4)"],
  focusRing: { radius: 4.5, fill: "var(--fg-1)", stroke: "var(--ink-1)", strokeWidth: 2 }
}

/** Shades for categorical series, brightest first. */
export const chartShades = ["var(--fg-1)", "var(--fg-2)", "var(--fg-3)", "var(--fg-4)"] as const

/** Grid rules: dashed 2 4 at 6% white. */
export const chartGrid = { stroke: "#fff", strokeOpacity: 0.06, strokeDasharray: "2 4" } as const

const tokens = {
  "--ts-chart-1": "var(--fg-1)",
  "--ts-chart-2": "var(--fg-2)",
  "--ts-chart-3": "var(--fg-3)",
  "--ts-chart-4": "var(--fg-4)",
  "--ts-chart-5": "var(--allow)",
  "--ts-chart-6": "var(--deny)",
  "--ts-chart-focus-fill": "var(--fg-1)",
  "--ts-chart-tooltip-background": "rgb(20 20 24 / 0.9)",
  "--ts-chart-tooltip-color": "var(--fg-2)",
  "--ts-chart-tooltip-border": "0",
  "--ts-chart-tooltip-border-radius": "10px",
  "--ts-chart-tooltip-padding": "9px 11px",
  "--ts-chart-tooltip-max-width": "16rem",
  "--ts-chart-tooltip-shadow":
    "0 8px 24px -8px rgb(0 0 0 / 0.8), 0 0 0 0.75px var(--line-3), inset 0 1px 0 rgb(255 255 255 / 0.06)",
  "--ts-chart-tooltip-font": "400 12px/1 var(--font-sans)"
} as CSSProperties

export interface ChartContainerProps extends ComponentProps<"div"> {
  /** Where the plot sits: `card` pads it like the brand kit's chart cards, `bare` adds nothing. */
  readonly surface?: "card" | "bare"
}

/**
 * The frame every chart renders in. It sets TanStack Charts' `--ts-chart-*` tokens (palette, tooltip chrome) and
 * the axis typography (11px mono, `fg-4`, tabular figures) the SVG inherits.
 */
export function ChartContainer({ className, surface = "bare", style, ...props }: ChartContainerProps) {
  return (
    <div
      data-slot="chart"
      className={cn(
        "relative grid min-w-0 text-fg-4",
        "[&_.ts-chart-host]:font-mono [&_.ts-chart-host]:text-[11px] [&_.ts-chart-host]:tabular-nums",
        "[&_.ts-chart-host]:touch-pan-y [&_svg]:overflow-visible",
        "[&_.ts-chart-tooltip]:backdrop-blur-[14px] [&_.ts-chart-tooltip]:pointer-events-none",
        "[&_.ts-chart-surface:focus-visible]:outline-none [&_.ts-chart-host:has(:focus-visible)]:rounded-lg",
        "[&_.ts-chart-host:has(:focus-visible)]:focus-ring",
        surface === "card" && "px-6 pt-[22px] pb-[18px] max-sm:px-3.5 max-sm:pt-[18px] max-sm:pb-3.5",
        className
      )}
      style={{ ...tokens, ...style }}
      {...props}
    />
  )
}

/** Title block and legend above the plot. */
export function ChartHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="chart-header"
      className={cn("mb-[18px] flex flex-wrap items-end justify-between gap-x-6 gap-y-3", className)}
      {...props}
    />
  )
}

/** Mono, uppercase label: what is measured and over what period. */
export function ChartTitle({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="chart-title"
      className={cn(
        "block font-mono text-[10.5px] leading-none font-medium tracking-[0.08em] text-fg-3 uppercase",
        className
      )}
      {...props}
    />
  )
}

export interface ChartValueProps extends ComponentProps<"span"> {
  /** Unit after the figure, e.g. "USDC". */
  readonly unit?: ReactNode
}

/** The headline figure, with an optional unit. */
export function ChartValue({ className, unit, children, ...props }: ChartValueProps) {
  return (
    <span
      data-slot="chart-value"
      className={cn(
        "mt-2 block font-sans text-[30px] leading-none tracking-[-0.04em] text-fg-1 tabular-nums max-sm:text-2xl",
        className
      )}
      {...props}
    >
      {children}
      {unit !== undefined && <span className="ml-1.5 text-[13px] tracking-normal text-fg-3">{unit}</span>}
    </span>
  )
}

export function ChartLegend({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="chart-legend"
      className={cn(
        "m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0 font-sans text-[12.5px] leading-none text-fg-2",
        className
      )}
      {...props}
    />
  )
}

/** Legend swatches: a line, a dashed rule, hatched headroom, an outcome, or a grey shade (any CSS colour). */
export type ChartSwatch = "line" | "dash" | "hatch" | "allow" | "deny" | (string & {})

const swatchClass: Record<string, string> = {
  line: "h-0.5 w-3.5 rounded-[1px] bg-fg-1",
  dash: "h-0 w-3.5 border-t-[1.5px] border-dashed border-white/45",
  hatch:
    "size-3 rounded-[3px] bg-[repeating-linear-gradient(45deg,rgb(255_255_255/0.22)_0_1.5px,transparent_1.5px_4px)] shadow-[inset_0_0_0_0.75px_var(--line-2)]",
  allow: "size-2 rounded-[2px] bg-allow",
  deny: "size-2 rounded-[2px] bg-deny"
}

export function ChartSwatchMark({ swatch, className }: { readonly swatch: ChartSwatch; readonly className?: string }) {
  const known = swatchClass[swatch]
  return (
    <i
      aria-hidden="true"
      className={cn("inline-block shrink-0", known ?? "size-2.5 rounded-[3px]", className)}
      style={known === undefined ? { background: swatch } : undefined}
    />
  )
}

export interface ChartLegendItemProps extends ComponentProps<"li"> {
  readonly swatch: ChartSwatch
}

export function ChartLegendItem({ swatch, className, children, ...props }: ChartLegendItemProps) {
  return (
    <li data-slot="chart-legend-item" className={cn("inline-flex items-center gap-[7px]", className)} {...props}>
      <ChartSwatchMark swatch={swatch} />
      {children}
    </li>
  )
}

/**
 * SVG paint servers the chart specs can't declare (TanStack Charts takes gradients only). Marks reference them by
 * `url(#id)`; an `id` is document-wide, so the defs can live in their own zero-size SVG.
 */
export function ChartHatch({ id }: { readonly id: string }) {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#fff" strokeOpacity="0.09" strokeWidth="1.5" />
        </pattern>
      </defs>
    </svg>
  )
}
