import { MeterBar, MeterRing } from "@namera-ai/ui/components/ui/meter"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A measurement within a known range. Amber near the limit, red at it." }

export default function MeterDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Bars">
        <div className="grid w-full max-w-md gap-5">
          <div className="flex items-baseline justify-between">
            <b className="font-sans text-[36px] font-normal tracking-[-0.045em] text-fg-1 tabular-nums">
              31.2<small className="text-[15px] text-fg-3">/ 50 GB</small>
            </b>
            <span className="font-mono text-xs text-fg-3">resets on the 1st</span>
          </div>
          <MeterBar
            label="Storage"
            value={31.25}
            max={50}
            warnAt={80}
            denyAt={100}
            tick={80}
            valueText="31.2 / 50 GB"
          />
          <MeterBar label="Bandwidth" value={44} max={50} warnAt={80} denyAt={100} valueText="44 / 50 GB" />
          <MeterBar
            label="API requests this hour"
            value={60}
            max={60}
            warnAt={80}
            denyAt={100}
            valueText="1,000 / 1,000"
          />
        </div>
      </Preview>
      <Preview label="Rings" className="gap-12">
        <MeterRing value={62} label="Storage" caption="of 50 GB" valueText="31.2" />
        <MeterRing value={88} warnAt={80} denyAt={100} label="CPU" caption="88%" />
        <MeterRing value={100} warnAt={80} denyAt={100} label="Seats" caption="10 / 10" />
      </Preview>
    </div>
  )
}
