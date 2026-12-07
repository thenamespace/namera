import { PermissionLayers } from "@namera-ai/ui/illustrations/permission-layers/permission-layers"
import { useRef } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Agents fire operations at the permission layer. Some pass, some stop." }

export default function PermissionLayersDemo() {
  const stage = useRef<HTMLDivElement>(null)
  return (
    <Preview className="block">
      <div className="relative isolate flex h-[760px] flex-col overflow-hidden rounded-[20px] bg-ink-0 shadow-hairline">
        <PermissionLayers stage={stage} />
        <p className="relative z-1 m-0 px-8 pt-14 text-center font-display text-[44px] leading-none text-fg-1">
          A budget, <em>not</em> your keys
        </p>
        <div ref={stage} className="min-h-0 flex-1" />
        {/* Room for the decision log, where the cursors don't fit. */}
        <div className="h-[184px] min-[1320px]:hidden" />
      </div>
    </Preview>
  )
}
