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
  description: "A user operation, span by span: validation, policy checks, execution, on one time axis."
}

const TRACE: WaterfallData = [
  {
    value: "userop",
    label: "handleOps",
    start: 0,
    duration: 1180,
    children: [
      {
        value: "validate",
        label: "validateUserOp",
        start: 20,
        duration: 420,
        children: [
          { value: "sig", label: "SessionKey.ecdsa", start: 40, duration: 90 },
          { value: "spend", label: "Policy.spend", start: 140, duration: 160 },
          { value: "rate", label: "Policy.rateLimit", start: 310, duration: 110 }
        ]
      },
      { value: "exec", label: "exactInputSingle", start: 470, duration: 600 },
      { value: "post", label: "postOp", start: 1080, duration: 90 }
    ]
  }
]

const GAS: Record<string, string> = {
  userop: "184,203",
  validate: "62,410",
  sig: "6,120",
  spend: "31,882",
  rate: "24,408",
  exec: "109,551",
  post: "12,242"
}

const ms = { style: "unit", unit: "millisecond", unitDisplay: "narrow" } as const

export default function WaterfallDemo() {
  const [expanded, setExpanded] = useState(["userop", "validate"])
  const rows = visibleWaterfallRows(TRACE, expanded)
  return (
    <div className="grid gap-6">
      <Preview label="User operation · Base" className="block p-6">
        <Waterfall
          aria-label="User operation trace"
          items={TRACE}
          expanded={expanded}
          onExpandedChange={setExpanded}
          format={ms}
          columns="minmax(180px,240px) 96px minmax(0,1fr)"
        >
          <WaterfallHeaderRow>
            <WaterfallColumnHeader>Span</WaterfallColumnHeader>
            <WaterfallColumnHeader className="justify-end">Gas</WaterfallColumnHeader>
            <WaterfallColumnHeader aria-label="Timeline">
              <WaterfallAxis maxTicks={5} />
              <WaterfallMark time={470}>execute</WaterfallMark>
            </WaterfallColumnHeader>
          </WaterfallHeaderRow>
          {rows.map(({ item }) => (
            <WaterfallRow key={item.value} value={item.value}>
              <WaterfallRowHeader>
                {item.children !== undefined && <WaterfallIndicator />}
                {item.label}
              </WaterfallRowHeader>
              <WaterfallCell>{GAS[item.value]}</WaterfallCell>
              <WaterfallBar tone={item.value === "post" ? "allow" : "default"} />
            </WaterfallRow>
          ))}
        </Waterfall>
      </Preview>
    </div>
  )
}
