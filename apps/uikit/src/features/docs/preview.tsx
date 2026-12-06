import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"

export interface PreviewProps {
  /** Subheading over the demo, e.g. "Sizes". */
  readonly label?: string
  readonly children: ReactNode
  readonly className?: string
}

/** One example on a kit page: an optional h2 and the live demo, laid straight on the page with no frame. */
export function Preview({ label, children, className }: PreviewProps) {
  return (
    <section className="grid gap-5">
      {label !== undefined && (
        <h2 className="m-0 font-sans text-title font-medium text-fg-1 first-letter:uppercase">{label}</h2>
      )}
      <div className={cn("relative isolate flex flex-wrap items-center gap-3", className)}>{children}</div>
    </section>
  )
}
