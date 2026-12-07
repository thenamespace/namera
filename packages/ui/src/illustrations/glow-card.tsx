import type { ComponentProps } from "react"
import { cn } from "../lib/cn.ts"

/**
 * A card with a light edge: brighter along the top, fading down the sides, and a faint pool of light at the top
 * centre. The site's surfaces; quieter than a glow, more lit than a flat panel.
 */
export function GlowCard({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-[20px] bg-[#0a0a0c]",
        "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:p-px",
        "before:bg-[linear-gradient(180deg,rgb(255_255_255/0.1),rgb(255_255_255/0.05)_40%,rgb(255_255_255/0.04))]",
        "before:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
        "after:pointer-events-none after:absolute after:inset-x-0 after:top-0 after:-z-1 after:h-40",
        "after:bg-[radial-gradient(50%_100%_at_50%_0%,rgb(255_255_255/0.025),transparent)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
