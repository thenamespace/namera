import { MarkHero } from "@namera-ai/ui/three/hero"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "The cover render: the mark as obsidian slabs that assemble in neutral studio light."
}

export default function HeroDemo() {
  return (
    <Preview className="aspect-video items-end justify-start overflow-hidden rounded-[20px]">
      <MarkHero className="absolute! inset-0 -z-10" />
      <div className="grid max-w-[420px] gap-3 p-10">
        <h2 className="text-fg-1 m-0 font-display text-[44px] leading-none">
          Permissions <em>for</em> agents.
        </h2>
        <p className="text-fg-2">Scoped, revocable session keys for AI agents.</p>
      </div>
    </Preview>
  )
}
