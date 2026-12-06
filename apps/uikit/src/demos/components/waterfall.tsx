import {
  visibleWaterfallRows,
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  type WaterfallData,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader
} from "@namera-ai/ui/components/ui/waterfall"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A trace, span by span on one time axis. Nested spans expand and collapse."
}

const TRACE: WaterfallData = [
  {
    value: "request",
    label: "GET /api/orders",
    start: 0,
    duration: 1180,
    children: [
      {
        value: "auth",
        label: "auth.verify",
        start: 20,
        duration: 420,
        children: [
          { value: "token", label: "jwt.decode", start: 40, duration: 90 },
          { value: "session", label: "redis.get", start: 140, duration: 160 },
          { value: "perms", label: "db.permissions", start: 310, duration: 110 }
        ]
      },
      { value: "query", label: "db.orders.select", start: 470, duration: 600 },
      { value: "render", label: "json.serialize", start: 1080, duration: 90 }
    ]
  }
]

const SIZE: Record<string, string> = {
  request: "48 KB",
  auth: "2 KB",
  token: "1 KB",
  session: "512 B",
  perms: "1 KB",
  query: "44 KB",
  render: "48 KB"
}

const ms = { style: "unit", unit: "millisecond", unitDisplay: "narrow" } as const

export default function WaterfallDemo() {
  const [expanded, setExpanded] = useState(["request", "auth"])
  const rows = visibleWaterfallRows(TRACE, expanded)
  return (
    <div className="grid gap-16">
      <Preview label="Request trace">
        <Waterfall
          aria-label="Request trace"
          items={TRACE}
          expanded={expanded}
          onExpandedChange={setExpanded}
          format={ms}
          columns="minmax(180px,240px) 96px minmax(0,1fr)"
        >
          <WaterfallHeaderRow>
            <WaterfallColumnHeader>Span</WaterfallColumnHeader>
            <WaterfallColumnHeader className="justify-end">Size</WaterfallColumnHeader>
            <WaterfallColumnHeader aria-label="Timeline">
              <WaterfallAxis maxTicks={5} />
              <WaterfallMark time={470}>query</WaterfallMark>
            </WaterfallColumnHeader>
          </WaterfallHeaderRow>
          {rows.map(({ item }) => (
            <WaterfallRow key={item.value} value={item.value}>
              <WaterfallRowHeader>
                {item.children !== undefined && <WaterfallIndicator />}
                {item.label}
              </WaterfallRowHeader>
              <WaterfallCell>{SIZE[item.value]}</WaterfallCell>
              <WaterfallBar tone={item.value === "render" ? "allow" : "default"} />
            </WaterfallRow>
          ))}
        </Waterfall>
      </Preview>
    </div>
  )
}
