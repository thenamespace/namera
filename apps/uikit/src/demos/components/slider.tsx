import { Slider } from "@namera-ai/ui/components/ui/slider"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A lit fill and a glass thumb with a value tooltip. Ranges, steps and a warn tone." }

const usdc = (value: number) => `${value.toLocaleString("en-US")} USDC`

export default function SliderDemo() {
  const [limit, setLimit] = useState(2_500)
  return (
    <div className="grid gap-6">
      <Preview className="flex-col">
        <div className="grid w-96 gap-4">
          <div className="flex items-baseline justify-between">
            <span className="font-sans text-[13px] font-medium text-fg-2">Daily limit</span>
            <span className="font-display text-[40px] leading-none text-fg-1 tabular-nums">
              {limit.toLocaleString("en-US")}
              <small className="ms-1.5 font-sans text-[13px] text-fg-3">USDC</small>
            </span>
          </div>
          <Slider
            thumbLabels={["Daily limit"]}
            value={limit}
            onValueChange={(value) => typeof value === "number" && setLimit(value)}
            min={0}
            max={10_000}
            step={250}
            tip={usdc}
            {...(limit > 7_500 ? { tone: "warn" as const } : {})}
          />
          <div className="flex justify-between font-sans text-[11.5px] text-fg-4 tabular-nums">
            <span>0</span>
            <span>5,000</span>
            <span>10,000</span>
          </div>
        </div>
      </Preview>
      <Preview label="Range" className="flex-col">
        <div className="grid w-96 gap-2">
          <span className="font-sans text-[13px] font-medium text-fg-2">Active hours (UTC)</span>
          <Slider
            thumbLabels={["Start hour", "End hour"]}
            defaultValue={[9, 17]}
            min={0}
            max={24}
            minStepsBetweenThumbs={1}
            tip={(hour) => `${String(hour).padStart(2, "0")}:00`}
          />
        </div>
      </Preview>
      <Preview label="States" className="flex-col">
        <div className="grid w-96 gap-6">
          <Slider thumbLabels={["Warn"]} defaultValue={90} tone="warn" />
          <Slider thumbLabels={["Disabled"]} defaultValue={40} disabled />
        </div>
      </Preview>
    </div>
  )
}
