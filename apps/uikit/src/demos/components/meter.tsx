import { MeterBar, MeterRing } from "@namera-ai/ui/components/ui/meter"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Spend against a limit. White with headroom, amber near it, red at it." }

export default function MeterDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Bars">
        <div className="grid w-full max-w-md gap-5">
          <div className="flex items-baseline justify-between">
            <b className="font-sans text-[36px] font-normal tracking-[-0.045em] text-fg-1 tabular-nums">
              31.25<small className="text-[15px] text-fg-3">/ 50 USDC</small>
            </b>
            <span className="font-mono text-xs text-fg-3">resets in 6h</span>
          </div>
          <MeterBar
            label="research-agent · daily"
            value={31.25}
            max={50}
            warnAt={80}
            denyAt={100}
            tick={80}
            valueText="31.25 / 50"
          />
          <MeterBar label="trader · daily" value={44} max={50} warnAt={80} denyAt={100} valueText="44.00 / 50" />
          <MeterBar
            label="checkout-bot · calls this hour"
            value={60}
            max={60}
            warnAt={80}
            denyAt={100}
            valueText="60 / 60"
          />
        </div>
      </Preview>
      <Preview label="Rings" className="gap-12">
        <MeterRing value={62} label="Today" caption="of 50 USDC" valueText="31.25" />
        <MeterRing value={88} warnAt={80} denyAt={100} label="Calls" caption="53 / 60" />
        <MeterRing value={100} warnAt={80} denyAt={100} label="Week" caption="limit hit" />
      </Preview>
    </div>
  )
}
