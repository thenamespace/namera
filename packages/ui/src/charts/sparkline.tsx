import { areaY, defineChart, dot, lineY } from "@tanstack/charts"
import { Chart } from "@tanstack/charts/react"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { useId, useMemo } from "react"
import { chartTheme } from "./chart-container.tsx"
import { monotoneCurve } from "./curve.tsx"

const tones = {
  default: { line: "var(--fg-1)", area: "#fff", areaOpacity: 0.06 },
  allow: { line: "var(--allow)", area: "var(--allow)", areaOpacity: 0.08 },
  deny: { line: "var(--deny)", area: "var(--deny)", areaOpacity: 0.08 }
} as const

export interface SparklineProps {
  readonly data: ReadonlyArray<number>
  /** White by default; `allow` or `deny` only when the series is an outcome. */
  readonly tone?: keyof typeof tones
  readonly height?: number
  /** Accessible name. Without one the sparkline is decorative: put the figure it illustrates in text nearby. */
  readonly ariaLabel?: string
  readonly className?: string
}

/** A guide-free trend line with a faint fill and a dot on the latest value, for KPI tiles and table cells. */
export function Sparkline({ data, tone = "default", height = 40, ariaLabel, className }: SparklineProps) {
  const id = useId().replaceAll(":", "")

  const definition = useMemo(() => {
    const paint = tones[tone]
    const rows = data.map((value, index) => ({ index, value }))
    const min = Math.min(...data)
    const max = Math.max(...data)
    const pad = (max - min || 1) * 0.12
    return defineChart({
      marks: [
        areaY(rows, {
          x: "index",
          y1: min - pad,
          y2: "value",
          fill: paint.area,
          fillOpacity: paint.areaOpacity,
          curve: monotoneCurve
        }),
        lineY(rows, { x: "index", y: "value", stroke: paint.line, strokeWidth: 1.5, curve: monotoneCurve }),
        dot(rows.slice(-1), { x: "index", y: "value", r: 2.5, fill: paint.line })
      ],
      scales: {
        x: { scale: scaleLinear().domain([0, Math.max(1, data.length - 1)]), axis: false },
        y: { scale: scaleLinear().domain([min - pad, max + pad]), axis: false }
      },
      theme: chartTheme,
      guides: false,
      margin: { top: 4, right: 4, bottom: 0, left: 1 },
      pointer: false,
      keyboard: false
    })
  }, [data, tone])

  return (
    <div className={className} aria-hidden={ariaLabel === undefined ? true : undefined}>
      <Chart
        definition={definition}
        height={height}
        idPrefix={id}
        tabIndex={-1}
        ariaLabel={ariaLabel ?? "Trend"}
      />
    </div>
  )
}
