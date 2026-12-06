import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"

/** A small product window: the frame every UI illustration on the landing page sits in. */
export function Window(
  { title, children, className }: {
    readonly title?: ReactNode
    readonly children: ReactNode
    readonly className?: string
  }
) {
  return (
    <div className={cn("overflow-hidden rounded-2xl bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-2)]", className)}>
      {title !== undefined && (
        <div className="flex h-10 items-center gap-3 border-b border-line-1 px-4 text-[12.5px] text-fg-3">
          <span aria-hidden="true" className="flex gap-1.5">
            {[0, 1, 2].map((dot) => <i key={dot} className="size-2 rounded-full bg-ink-4" />)}
          </span>
          {title}
        </div>
      )}
      {children}
    </div>
  )
}
