import { barY, defineChart } from "@tanstack/charts"
import { Chart } from "@tanstack/charts/react/tooltip"
import { scaleBand } from "@tanstack/charts/scales/band"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { tooltip } from "@tanstack/charts/tooltip"
import { useId, useMemo } from "react"
import { chartGrid, chartTheme } from "./chart-container.tsx"
import { ChartTooltipBody } from "./chart-tooltip.tsx"

export interface BarChartPoint {
  /** Axis label for the period, e.g. "Nov 16". */
  readonly label: string
  readonly allowed: number
  readonly blocked: number
}

export interface BarChartProps {
  readonly data: ReadonlyArray<BarChartPoint>
  readonly height?: number
  /** Show every nth period label on the axis. Defaults to about five labels. */
  readonly labelEvery?: number
  /** Accessible summary, e.g. "Calls per day over 14 days: 1,402 allowed, 61 blocked". */
  readonly ariaLabel: string
  readonly className?: string
}

const dimmed = [{ when: { focus: "unmatched" as const }, style: { opacity: 0.35 } }]

/**
 * Allowed and blocked calls per period, stacked: allowed in green, blocked in red on top with a gap so a small
 * count is never hidden. Hovering a period dims the others.
 */
export function BarChart({ data, height = 220, labelEvery, ariaLabel, className }: BarChartProps) {
  const id = useId().replaceAll(":", "")

  const definition = useMemo(() => {
    const peak = Math.max(1, ...data.map((point) => point.allowed + point.blocked))
    const step = 10 ** Math.floor(Math.log10(peak))
    const top = Math.ceil((peak * 1.05) / (step / 5)) * (step / 5)
    // Blocked sits on allowed with ~2px between them; the chart's plot is about `height - 40` px tall.
    const gap = (top / Math.max(40, height - 40)) * 2
    const every = labelEvery ?? Math.max(1, Math.ceil(data.length / 5))
    const xTicks = data.filter((_, index) => index % every === Math.floor(every / 2)).map((point) => point.label)
    const blocked = data.filter((point) => point.blocked > 0)

    return defineChart({
      marks: [
        barY(data, {
          id: "allowed",
          x: "label",
          y1: 0,
          y2: "allowed",
          fill: "var(--allow)",
          fillOpacity: 0.85,
          maxThickness: 22,
          radius: (point) => (point.blocked > 0 ? 0 : [4, 4, 0, 0]),
          states: dimmed
        }),
        barY(blocked, {
          id: "blocked",
          x: "label",
          y1: (point) => point.allowed + gap,
          y2: (point) => point.allowed + gap + point.blocked,
          fill: "var(--deny)",
          maxThickness: 22,
          radius: [4, 4, 0, 0],
          states: dimmed
        })
      ],
      scales: {
        x: {
          scale: () => scaleBand<string>().padding(0.4),
          axis: { line: false, ticks: { values: xTicks, size: 0, padding: 10 }, tickLabels: { thin: false } }
        },
        y: {
          scale: scaleLinear().domain([0, top]),
          side: "right",
          grid: chartGrid,
          axis: { line: false, ticks: { values: [0, top / 2, top], size: 0, padding: 8 } }
        }
      },
      theme: chartTheme,
      margin: { top: 12, left: 4 },
      focus: "group-x",
      focusRing: false,
      maxFocusDistance: Number.POSITIVE_INFINITY,
      tooltip: {
        use: tooltip,
        placement: ["top", "right", "left"],
        offset: 12,
        motion: false,
        // Above the whole stack, not the allowed segment, so the blocked count stays visible.
        anchor: (points) =>
          points.length === 0 ? null : { x: points[0]!.x, y: Math.min(...points.map((point) => point.y)) }
      }
    })
  }, [data, height, labelEvery])

  return (
    <div className={className}>
      <Chart
        definition={definition}
        height={height}
        idPrefix={id}
        ariaLabel={ariaLabel}
        renderTooltipBody={({ primaryPoint }) => {
          if (primaryPoint === undefined) return null
          const point = primaryPoint.datum
          return (
            <ChartTooltipBody
              title={point.label}
              rows={[
                { label: "Allowed", value: point.allowed.toLocaleString("en-US"), swatch: "allow" },
                { label: "Blocked", value: point.blocked.toLocaleString("en-US"), swatch: "deny" }
              ]}
            />
          )
        }}
      />
    </div>
  )
}
