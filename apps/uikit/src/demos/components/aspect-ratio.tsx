import { AspectRatio } from "@namera-ai/ui/components/ui/aspect-ratio"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Keeps content at a set width-to-height ratio as it resizes." }

export default function AspectRatioDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="16 / 9 · 1 / 1" className="grid grid-cols-[2fr_1fr] items-start gap-4">
        {[16 / 9, 1].map((ratio) => (
          <AspectRatio
            key={ratio}
            ratio={ratio}
            className="grid place-items-center rounded-2xl bg-ink-2 shadow-hairline"
          >
            <span className="size-full rounded-2xl bg-[linear-gradient(135deg,#26292c,#0e0f11)]" />
            <span className="absolute bottom-3 left-4 font-mono text-xs text-fg-3">
              {ratio === 1 ? "1 / 1" : "16 / 9"}
            </span>
          </AspectRatio>
        ))}
      </Preview>
    </div>
  )
}
