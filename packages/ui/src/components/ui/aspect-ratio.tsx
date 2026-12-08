import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export interface AspectRatioProps extends ComponentProps<"div"> {
  /** Width over height, like `16 / 9`. */
  readonly ratio?: number
}

/** Holds its content to a ratio as the width changes: previews, renders, video. */
export function AspectRatio({ ratio = 1, className, style, ...props }: AspectRatioProps) {
  return (
    <div
      data-slot="aspect-ratio"
      className={cn("relative w-full overflow-hidden [&>img]:size-full [&>img]:object-cover", className)}
      style={{ aspectRatio: ratio, ...style }}
      {...props}
    />
  )
}
