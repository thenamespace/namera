import { cn } from "@namera-ai/ui/lib/cn"
import type { ComponentProps } from "react"

/** A small mono label: a policy kind, a category, a chain. */
export function Tag({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-md bg-ink-2 px-2 font-mono text-[11px] text-fg-2 shadow-[inset_0_0_0_1px_var(--line-1)]",
        className
      )}
      {...props}
    />
  )
}
