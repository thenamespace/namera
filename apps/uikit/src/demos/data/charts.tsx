import { AreaChart } from "@namera-ai/ui/charts/area-chart"
import { BarChart } from "@namera-ai/ui/charts/bar-chart"
import {
  ChartContainer,
  ChartHeader,
  ChartLegend,
  ChartLegendItem,
  ChartTitle,
  ChartValue
} from "@namera-ai/ui/charts/chart-container"
import { formatAmount } from "@namera-ai/ui/charts/chart-tooltip"
import { DonutChart } from "@namera-ai/ui/charts/donut-chart"
import { Sparkline } from "@namera-ai/ui/charts/sparkline"
import { Card } from "@namera-ai/ui/components/ui/card"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "TanStack Charts in white light. Colour only for allowed and blocked." }

const LIMIT = 50
const noise = (i: number) => {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453
  return x - Math.floor(x)
}
const DAY0 = Date.UTC(2026, 10, 7)
const day = (i: number) =>
  new Date(DAY0 + i * 864e5).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

const SPEND = Array.from({ length: 30 }, (_, i) => ({
  label: day(i),
  value: Number(Math.min(LIMIT, 18 + i * 0.75 + Math.sin(i / 2.6) * 7 + noise(i) * 9).toFixed(2))
}))
const CALLS = Array.from({ length: 14 }, (_, i) => ({
  label: day(i + 16),
  allowed: Math.round(60 + noise(i + 40) * 50 + i * 3),
  blocked: Math.round(noise(i + 90) * 9 + (i === 9 ? 14 : 0))
}))
const TOKENS = [
  { label: "USDC", value: 1184.2 },
  { label: "ETH", value: 296.4 },
  { label: "DAI", value: 162.9 },
  { label: "Other", value: 41.5 }
]

const spent = SPEND.reduce((sum, point) => sum + point.value, 0)
const allowed = CALLS.reduce((sum, point) => sum + point.allowed, 0)
const blocked = CALLS.reduce((sum, point) => sum + point.blocked, 0)

function Kpi(
  { title, value, unit, delta, tone, data }: {
    readonly title: string
    readonly value: string
    readonly unit?: string
    readonly delta: string
    readonly tone?: "allow" | "deny"
    readonly data: ReadonlyArray<number>
  }
) {
  return (
    <Card className="gap-2.5 rounded-[18px] p-[18px] pb-3.5">
      <ChartTitle>{title}</ChartTitle>
      <ChartValue className="mt-0 text-[28px]" {...(unit === undefined ? {} : { unit })}>{value}</ChartValue>
      <span
        className={tone === "allow"
          ? "text-xs text-allow"
          : tone === "deny"
          ? "text-xs text-[#ff8a8e]"
          : "text-xs text-fg-3"}
      >
        {delta}
      </span>
      <Sparkline data={data} {...(tone === undefined ? {} : { tone })} />
    </Card>
  )
}

export default function ChartsDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Area · spend against the limit" className="block min-h-0 p-6">
        <Card className="p-0">
          <ChartContainer surface="card">
            <ChartHeader>
              <div>
                <ChartTitle>Spent · 30 days</ChartTitle>
                <ChartValue unit="USDC">{formatAmount(spent)}</ChartValue>
              </div>
              <ChartLegend>
                <ChartLegendItem swatch="line">research-agent</ChartLegendItem>
                <ChartLegendItem swatch="dash">Daily limit</ChartLegendItem>
                <ChartLegendItem swatch="hatch">Headroom</ChartLegendItem>
              </ChartLegend>
            </ChartHeader>
            <AreaChart
              data={SPEND}
              limit={LIMIT}
              valueLabel="Spent"
              ariaLabel={`Daily spend over 30 days, ${
                formatAmount(spent)
              } USDC in total, against a ${LIMIT} USDC daily limit`}
            />
          </ChartContainer>
        </Card>
      </Preview>

      <Preview label="Stacked bars · allowed and blocked" className="block min-h-0 p-6">
        <Card className="p-0">
          <ChartContainer surface="card">
            <ChartHeader>
              <div>
                <ChartTitle>Calls · 14 days</ChartTitle>
                <ChartValue>
                  {allowed.toLocaleString("en-US")}{" "}
                  <span className="text-[13px] tracking-normal text-fg-3">allowed</span> {blocked}{" "}
                  <span className="text-[13px] tracking-normal text-fg-3">blocked</span>
                </ChartValue>
              </div>
              <ChartLegend>
                <ChartLegendItem swatch="allow">Allowed</ChartLegendItem>
                <ChartLegendItem swatch="deny">Blocked</ChartLegendItem>
              </ChartLegend>
            </ChartHeader>
            <BarChart
              data={CALLS}
              ariaLabel={`Calls per day over 14 days: ${allowed} allowed, ${blocked} blocked`}
            />
          </ChartContainer>
        </Card>
      </Preview>

      <Preview label="KPI tiles" className="block min-h-0 p-6">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <Kpi
            title="Spent today"
            value="82.40"
            unit="USDC"
            delta="+12.4% vs yesterday"
            data={SPEND.slice(-14).map((point) => point.value)}
          />
          <Kpi
            title="Calls · 14 days"
            value={allowed.toLocaleString("en-US")}
            delta="+8.1%"
            tone="allow"
            data={CALLS.map((point) => point.allowed)}
          />
          <Kpi
            title="Blocked · 14 days"
            value={String(blocked)}
            delta="3 today"
            tone="deny"
            data={CALLS.map((point) => point.blocked)}
          />
        </div>
      </Preview>

      <Preview label="Donut · spend by token" className="block min-h-0 p-6">
        <Card className="p-0">
          <ChartContainer surface="card">
            <ChartHeader>
              <ChartTitle>Spend by token · 30 days</ChartTitle>
            </ChartHeader>
            <DonutChart data={TOKENS} caption="4 tokens" />
          </ChartContainer>
        </Card>
      </Preview>
    </div>
  )
}
