import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"
import { GlowCard } from "../primitives.tsx"

/** A small product window on a lit card: the frame every UI illustration on the landing page sits in. */
export function Window(
  { title, children, className }: {
    readonly title?: ReactNode
    readonly children: ReactNode
    readonly className?: string
  }
) {
  return (
    <GlowCard className={cn("text-left", className)}>
      {title !== undefined && (
        <div className="flex h-10 items-center gap-3 border-b border-line-1 px-4 text-[12.5px] text-fg-3">
          <span aria-hidden="true" className="flex gap-1.5">
            {[0, 1, 2].map((dot) => <i key={dot} className="size-2.5 rounded-full bg-[#1c1e21]" />)}
          </span>
          {title}
        </div>
      )}
      {children}
    </GlowCard>
  )
}
