import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"

/** A titled block on a social page, with an optional one-line note on the right. */
export function Section(
  { title, note, children, className }: {
    readonly title: string
    readonly note?: string
    readonly children: ReactNode
    readonly className?: string
  }
) {
  return (
    <section className="grid gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="m-0 font-sans text-title font-medium text-fg-1">{title}</h2>
        {note !== undefined && <p className="m-0 text-[13px] text-fg-3">{note}</p>}
      </div>
      <div className={cn("grid min-w-0 gap-5 [&>*]:min-w-0", className)}>{children}</div>
    </section>
  )
}
