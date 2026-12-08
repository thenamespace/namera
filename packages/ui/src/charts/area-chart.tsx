import { areaY, defineChart, dot, lineY, ruleY, text } from "@tanstack/charts"
import { crosshair } from "@tanstack/charts/crosshair"
import { decorative } from "@tanstack/charts/mark/decorative"
import { Chart } from "@tanstack/charts/react/tooltip"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { scalePoint } from "@tanstack/charts/scales/point"
import { tooltip } from "@tanstack/charts/tooltip"
import { useId, useMemo } from "react"
import { chartGrid, ChartHatch, chartTheme } from "./chart-container.tsx"
import { ChartTooltipBody, formatAmount } from "./chart-tooltip.tsx"
import { monotoneCurve } from "./curve.tsx"

export interface AreaChartPoint {
  /** Axis label for the period, e.g. "Nov 7". */
  readonly label: string
  readonly value: number
}

export interface AreaChartProps {
  readonly data: ReadonlyArray<AreaChartPoint>
  /** A limit drawn as a dashed rule; the space between the curve and the rule is hatched as headroom. */
  readonly limit?: number
  /** What the curve measures, used in the tooltip. */
  readonly valueLabel?: string
  readonly format?: (value: number) => string
  readonly height?: number
  /** Accessible summary of the chart, e.g. "Daily spend over 30 days, 1,184.20 USDC against a 50 USDC limit". */
  readonly ariaLabel: string
  readonly className?: string
}

const pickTicks = (labels: ReadonlyArray<string>): Array<string> => {
  const last = labels.length - 1
  if (last < 1) return [...labels]
  const steps = Math.min(4, last)
  return Array.from({ length: steps + 1 }, (_, i) => labels[Math.round((i * last) / steps)]!)
}

/**
 * A value over time against a limit: a 2px white monotone curve over a white-to-clear fill, the limit as a dashed
 * rule, hatched headroom between them, and the latest value marked with a dot, halo and label. Pointer and
 * keyboard focus move a crosshair with a tooltip.
 */
export function AreaChart({
  data,
  limit,
  valueLabel = "Value",
  format = formatAmount,
  height = 260,
  ariaLabel,
  className
}: AreaChartProps) {
  const id = useId().replaceAll(":", "")
  const hatchId = `${id}-hatch`

  const definition = useMemo(() => {
    const peak = Math.max(limit ?? 0, ...data.map((point) => point.value))
    const top = limit === undefined ? peak * 1.15 : Math.max(limit * 1.2, peak * 1.05)
    const ticks = limit === undefined ? [0, Math.round(top / 2), Math.round(top)] : [0, limit / 2, limit]
    const latest = data.slice(-1)
    const labels = data.map((point) => point.label)
    const xTicks = pickTicks(labels)
    const firstLabel = labels[0]
    const lastLabel = labels.at(-1)

    return defineChart({
      marks: [
        ...(limit === undefined ? [] : [
          decorative(
            areaY(data, {
              x: "label",
              y1: "value",
              y2: limit,
              fill: `url(#${hatchId})`,
              fillOpacity: 1,
              curve: monotoneCurve
            })
          )
        ]),
        decorative(
          areaY(data, {
            x: "label",
            y1: 0,
            y2: "value",
            fill: `url(#${id}-fill)`,
            fillOpacity: 1,
            curve: monotoneCurve
          })
        ),
        ...(limit === undefined ? [] : [
          ruleY([limit], { stroke: "#fff", strokeOpacity: 0.4, strokeWidth: 1, strokeDasharray: "4 4" })
        ]),
        lineY(data, { x: "label", y: "value", stroke: "var(--fg-1)", strokeWidth: 2, curve: monotoneCurve }),
        crosshair({ x: { stroke: "#fff", strokeOpacity: 0.18, strokeWidth: 1 }, y: false }),
        decorative(
          dot(latest, {
            x: "label",
            y: "value",
            r: 9,
            fill: "#fff",
            fillOpacity: 0.1,
            stroke: "#fff",
            strokeOpacity: 0.25,
            strokeWidth: 0.75,
            states: [{ when: { focus: "unmatched" }, style: { opacity: 0 } }]
          })
        ),
        decorative(
          dot(latest, {
            x: "label",
            y: "value",
            r: 4.5,
            fill: "var(--fg-1)",
            stroke: "var(--ink-1)",
            strokeWidth: 2,
            states: [{ when: { focus: "unmatched" }, style: { opacity: 0 } }]
          })
        ),
        decorative(
          text(latest, {
            x: "label",
            y: "value",
            text: (point) => format(point.value),
            fill: "var(--fg-1)",
            fontSize: 12,
            fontWeight: 500,
            anchor: "end",
            dx: -14,
            dy: 22,
            states: [{ when: { focus: "unmatched" }, style: { opacity: 0 } }]
          })
        )
      ],
      scales: {
        x: {
          scale: () => scalePoint<string>().padding(0),
          axis: {
            line: false,
            ticks: { values: xTicks, size: 0, padding: 10 },
            tickLabels: {
              thin: false,
              anchor: ({ value }) => (value === firstLabel ? "start" : value === lastLabel ? "end" : "middle")
            }
          }
        },
        y: {
          scale: scaleLinear().domain([0, top]),
          side: "right",
          grid: chartGrid,
          axis: {
            line: false,
            ticks: { values: ticks, size: 0, padding: 8, format: (value) => String(Math.round(value)) }
          }
        }
      },
      gradients: [{
        id: `${id}-fill`,
        x1: 0,
        y1: 0,
        x2: 0,
        y2: 1,
        stops: [{ offset: 0, color: "#fff", opacity: 0.16 }, { offset: 1, color: "#fff", opacity: 0 }]
      }],
      theme: chartTheme,
      margin: { top: 16, left: 8 },
      focus: "nearest-x",
      maxFocusDistance: Number.POSITIVE_INFINITY,
      tooltip: { use: tooltip, placement: "top", offset: 14, motion: false }
    })
  }, [data, limit, format, hatchId, id])

  return (
    <div className={className}>
      <ChartHatch id={hatchId} />
      <Chart
        definition={definition}
        height={height}
        idPrefix={id}
        ariaLabel={ariaLabel}
        renderTooltipBody={({ primaryPoint }) => {
          if (primaryPoint === undefined) return null
          const value = primaryPoint.datum.value
          return (
            <ChartTooltipBody
              title={primaryPoint.datum.label}
              rows={[
                { label: valueLabel, value: format(value) },
                ...(limit === undefined ? [] : [{ label: "Headroom", value: format(Math.max(0, limit - value)) }])
              ]}
            />
          )
        }}
      />
    </div>
  )
}
