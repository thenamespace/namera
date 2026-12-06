import { AppIcon } from "@namera-ai/ui/components/brand/app-icon"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Black squircle, lit rim, the mark in brushed metal." }

const LADDER = [200, 160, 120, 64, 48, 32] as const

export default function AppIconDemo() {
  return (
    <div className="grid gap-6">
      <Preview className="min-h-[420px]">
        <AppIcon size={320} title="Namera" className="drop-shadow-[0_40px_60px_rgb(0_0_0/0.8)]" />
      </Preview>
      <Preview label="Sizes · bevel from 48px up" className="items-end gap-9">
        {LADDER.map((size) => (
          <figure key={size} className="m-0 grid justify-items-center gap-3">
            <AppIcon size={size} shadow />
            <figcaption className="font-mono text-[11.5px] text-fg-3">{size}</figcaption>
          </figure>
        ))}
      </Preview>
    </div>
  )
}
