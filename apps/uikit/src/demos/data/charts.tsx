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

export const meta = { description: "Area, bar, donut and sparkline charts in greyscale, with colour only for status." }

const TARGET = 5_000
const noise = (i: number) => {
  const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453
  return x - Math.floor(x)
}
const DAY0 = Date.UTC(2026, 10, 7)
const day = (i: number) =>
  new Date(DAY0 + i * 864e5).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

const REVENUE = Array.from({ length: 30 }, (_, i) => ({
  label: day(i),
  value: Math.round(Math.min(TARGET, 1_800 + i * 75 + Math.sin(i / 2.6) * 700 + noise(i) * 900))
}))
const REQUESTS = Array.from({ length: 14 }, (_, i) => ({
  label: day(i + 16),
  allowed: Math.round(60 + noise(i + 40) * 50 + i * 3),
  blocked: Math.round(noise(i + 90) * 9 + (i === 9 ? 14 : 0))
}))
const BROWSERS = [
  { label: "Chrome", value: 1184 },
  { label: "Safari", value: 296 },
  { label: "Firefox", value: 163 },
  { label: "Other", value: 42 }
]

const revenue = REVENUE.reduce((sum, point) => sum + point.value, 0)
const allowed = REQUESTS.reduce((sum, point) => sum + point.allowed, 0)
const blocked = REQUESTS.reduce((sum, point) => sum + point.blocked, 0)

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
    <div className="grid gap-16">
      <Preview label="Area · revenue against a target">
        <Card className="p-0">
          <ChartContainer surface="card">
            <ChartHeader>
              <div>
                <ChartTitle>Revenue · 30 days</ChartTitle>
                <ChartValue unit="USD">{formatAmount(revenue)}</ChartValue>
              </div>
              <ChartLegend>
                <ChartLegendItem swatch="line">Revenue</ChartLegendItem>
                <ChartLegendItem swatch="dash">Daily target</ChartLegendItem>
                <ChartLegendItem swatch="hatch">Headroom</ChartLegendItem>
              </ChartLegend>
            </ChartHeader>
            <AreaChart
              data={REVENUE}
              limit={TARGET}
              valueLabel="Revenue"
              ariaLabel={`Daily revenue over 30 days, ${
                formatAmount(revenue)
              } USD in total, against a ${TARGET} USD daily target`}
            />
          </ChartContainer>
        </Card>
      </Preview>

      <Preview label="Stacked bars · successful and failed">
        <Card className="p-0">
          <ChartContainer surface="card">
            <ChartHeader>
              <div>
                <ChartTitle>Requests · 14 days</ChartTitle>
                <ChartValue>
                  {allowed.toLocaleString("en-US")}{" "}
                  <span className="text-[13px] tracking-normal text-fg-3">successful</span> {blocked}{" "}
                  <span className="text-[13px] tracking-normal text-fg-3">failed</span>
                </ChartValue>
              </div>
              <ChartLegend>
                <ChartLegendItem swatch="allow">Successful</ChartLegendItem>
                <ChartLegendItem swatch="deny">Failed</ChartLegendItem>
              </ChartLegend>
            </ChartHeader>
            <BarChart
              data={REQUESTS}
              ariaLabel={`Requests per day over 14 days: ${allowed} successful, ${blocked} failed`}
            />
          </ChartContainer>
        </Card>
      </Preview>

      <Preview label="KPI tiles">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <Kpi
            title="Revenue today"
            value="4,231.89"
            unit="USD"
            delta="+12.4% vs yesterday"
            data={REVENUE.slice(-14).map((point) => point.value)}
          />
          <Kpi
            title="Requests · 14 days"
            value={allowed.toLocaleString("en-US")}
            delta="+8.1%"
            tone="allow"
            data={REQUESTS.map((point) => point.allowed)}
          />
          <Kpi
            title="Errors · 14 days"
            value={String(blocked)}
            delta="3 today"
            tone="deny"
            data={REQUESTS.map((point) => point.blocked)}
          />
        </div>
      </Preview>

      <Preview label="Donut · visitors by browser">
        <Card className="p-0">
          <ChartContainer surface="card">
            <ChartHeader>
              <ChartTitle>Visitors by browser · 30 days</ChartTitle>
            </ChartHeader>
            <DonutChart data={BROWSERS} caption="4 browsers" />
          </ChartContainer>
        </Card>
      </Preview>
    </div>
  )
}
