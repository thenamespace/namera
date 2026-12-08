import type { ReactNode } from "react"
import { cn } from "../lib/cn.ts"
import { type ChartSwatch, ChartSwatchMark } from "./chart-container.tsx"

export interface ChartTooltipRow {
  readonly label: string
  readonly value: ReactNode
  readonly swatch?: ChartSwatch
}

export interface ChartTooltipBodyProps {
  readonly title: ReactNode
  readonly rows: ReadonlyArray<ChartTooltipRow>
}

/**
 * Body for TanStack Charts' native tooltip (`renderTooltipBody`): a bold heading, then label/value rows with the
 * values in mono. A React body replaces the native chrome, so the body draws the brand's floating surface itself.
 */
export function ChartTooltipBody({ title, rows }: ChartTooltipBodyProps) {
  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        "grid min-w-32 gap-1.5 rounded-[10px] bg-[rgb(20_20_24/0.9)] px-[11px] py-[9px] font-sans text-xs leading-none text-fg-2",
        "shadow-[0_8px_24px_-8px_rgb(0_0_0/0.8),0_0_0_0.75px_var(--line-3),inset_0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-[14px]"
      )}
    >
      <b className="font-medium text-fg-1">{title}</b>
      {rows.map((row) => (
        <span key={row.label} className="flex justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-fg-3">
            {row.swatch !== undefined && <ChartSwatchMark swatch={row.swatch} />}
            {row.label}
          </span>
          <span className="font-mono text-fg-1 tabular-nums">{row.value}</span>
        </span>
      ))}
    </div>
  )
}

const usdFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Two decimals with grouping, the way amounts read across Namera: `1,184.20`. */
export const formatAmount = (value: number): string => usdFormat.format(value)
