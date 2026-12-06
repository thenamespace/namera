import { defineChart } from "@tanstack/charts"
import { pie, polar, radialArc } from "@tanstack/charts/polar"
import { Chart } from "@tanstack/charts/react"
import { useId, useMemo, useState } from "react"
import { cn } from "../lib/cn.ts"
import { chartShades, chartTheme, ChartTitle } from "./chart-container.tsx"
import { formatAmount } from "./chart-tooltip.tsx"

const formatDollars = (value: number): string => `$${formatAmount(value)}`

export interface DonutChartSlice {
  readonly label: string
  readonly value: number
}

export interface DonutChartProps {
  /** Up to four slices, largest first; they take the four greys in order. Fold the rest into "Other". */
  readonly data: ReadonlyArray<DonutChartSlice>
  readonly format?: (value: number) => string
  /** Caption under the total in the centre, e.g. "4 tokens". */
  readonly caption?: string
  readonly size?: number
  readonly ariaLabel?: string
  readonly className?: string
}

/**
 * Part-to-whole in four greys: a thin ring with gaps, the total (or the hovered slice) in the centre, and a legend
 * with values and shares. Hovering a slice or a legend row brings it forward.
 */
export function DonutChart({
  data,
  format = formatDollars,
  caption,
  size = 180,
  ariaLabel,
  className
}: DonutChartProps) {
  const id = useId().replaceAll(":", "")
  const [active, setActive] = useState<number | null>(null)
  const total = data.reduce((sum, slice) => sum + slice.value, 0)
  const share = (value: number) => (total === 0 ? 0 : (value / total) * 100)

  const definition = useMemo(() => {
    const shade = (index: number) => chartShades[index % chartShades.length]!
    const slices = pie(data.map((slice, index) => ({ ...slice, order: index })), {
      value: "value",
      gapAngle: 0.035
    })
    return defineChart({
      marks: [
        polar({
          scales: { angle: null, radius: null },
          marks: [
            radialArc(slices, {
              key: "label",
              innerRadius: ({ radius }) => radius * 0.78,
              outerRadius: ({ radius }) => radius,
              fill: (slice) => shade(slice.order),
              states: [
                { when: { focus: "unmatched" }, style: { opacity: 0.35 } },
                {
                  when: { focus: "primary" },
                  style: { stroke: ({ datum }) => shade(datum.order), strokeWidth: 4 }
                }
              ]
            })
          ],
          inset: 2
        })
      ],
      scales: { x: null, y: null },
      theme: chartTheme,
      margin: 0,
      focusRing: false
    })
  }, [data])

  const shown = active === null ? undefined : data[active]

  return (
    <div className={cn("flex flex-wrap items-center gap-x-12 gap-y-8", className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <Chart
          definition={definition}
          width={size}
          height={size}
          idPrefix={id}
          ariaLabel={ariaLabel ?? data.map((slice) => `${slice.label} ${format(slice.value)}`).join(", ")}
          onFocusChange={(point) => setActive(point === null ? null : point.datum.order)}
        />
        <div className="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-1.5">
          <ChartTitle>{shown?.label ?? "Total"}</ChartTitle>
          <b className="font-sans text-[22px] leading-none font-normal tracking-[-0.03em] text-fg-1 tabular-nums">
            {format(shown?.value ?? total)}
          </b>
          <span className="text-xs text-fg-3 tabular-nums">
            {shown === undefined ? caption : `${share(shown.value).toFixed(1)}%`}
          </span>
        </div>
      </div>
      <ul className="m-0 grid min-w-[220px] flex-1 list-none p-0">
        {data.map((slice, index) => (
          <li
            key={slice.label}
            data-active={active === index ? "" : undefined}
            onPointerEnter={() => setActive(index)}
            onPointerLeave={() => setActive(null)}
            className={cn(
              "grid grid-cols-[10px_1fr_auto_40px] items-center gap-2.5 rounded-lg px-2 py-2.5 text-[13.5px] text-fg-2",
              "border-b-[0.75px] border-line-1 last:border-b-0",
              "transition-colors duration-(--duration-fast) ease-glide data-active:bg-white/4 data-active:text-fg-1"
            )}
          >
            <i aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: chartShades[index % 4] }} />
            {slice.label}
            <span className="font-mono text-[12.5px] text-fg-1 tabular-nums">{format(slice.value)}</span>
            <em className="text-right text-xs text-fg-3 not-italic tabular-nums">{share(slice.value).toFixed(0)}%</em>
          </li>
        ))}
      </ul>
    </div>
  )
}
