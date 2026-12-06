import { Mark } from "@namera-ai/ui/components/brand/mark"
import { AspectRatio } from "@namera-ai/ui/components/ui/aspect-ratio"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Holds a preview, render or video to its ratio as the width changes." }

export default function AspectRatioDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="16 / 9 · 1 / 1" className="grid grid-cols-[2fr_1fr] items-start gap-4 p-6">
        {[16 / 9, 1].map((ratio) => (
          <AspectRatio
            key={ratio}
            ratio={ratio}
            className="grid place-items-center rounded-2xl bg-[radial-gradient(60%_60%_at_50%_45%,rgb(255_255_255/0.06),transparent_70%),var(--ink-2)] shadow-hairline"
          >
            <Mark size={56} className="text-fg-1" />
            <span className="absolute bottom-3 left-4 font-mono text-xs text-fg-3">
              {ratio === 1 ? "1 / 1" : "16 / 9"}
            </span>
          </AspectRatio>
        ))}
      </Preview>
    </div>
  )
}
