import { cn } from "@namera-ai/ui/lib/cn"
import type { ReactNode } from "react"

export interface PreviewProps {
  readonly label?: string
  readonly children: ReactNode
  readonly className?: string
}

/** The frame a live demo sits in: ink panel, hairline, a dot grid that fades at the edges. */
export function Preview({ label, children, className }: PreviewProps) {
  return (
    <div className="overflow-hidden rounded-2xl bg-ink-1 shadow-hairline">
      {label !== undefined && (
        <div className="flex h-11 items-center border-b border-line-1 px-[18px] font-mono text-label text-fg-3 uppercase">
          {label}
        </div>
      )}
      <div
        className={cn(
          "relative isolate flex min-h-56 flex-wrap items-center justify-center gap-3 p-8 dot-grid",
          className
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(80%_70%_at_50%_50%,transparent_30%,var(--ink-1)_100%)]"
        />
        {children}
      </div>
    </div>
  )
}
