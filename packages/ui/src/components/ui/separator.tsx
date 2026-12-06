import { Separator as UISeparator } from "@ui-sdk/react/separator"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

export interface SeparatorProps extends Omit<ComponentProps<typeof UISeparator>, "className"> {
  readonly className?: string
  /** Fades out at both ends instead of a flat hairline. */
  readonly fade?: boolean
}

/** A 1px hairline, horizontal or vertical. */
export function Separator({ className, fade, orientation = "horizontal", ...props }: SeparatorProps) {
  return (
    <UISeparator
      orientation={orientation}
      className={cn(
        "shrink-0 bg-line-2 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
        "data-[orientation=vertical]:min-h-4 data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        fade === true && [
          "data-[orientation=horizontal]:[mask:linear-gradient(90deg,transparent,#000_20%,#000_80%,transparent)]",
          "data-[orientation=vertical]:[mask:linear-gradient(180deg,transparent,#000_25%,#000_75%,transparent)]"
        ],
        className
      )}
      {...props}
    />
  )
}

export interface LabeledSeparatorProps extends ComponentProps<"div"> {
  readonly children: ReactNode
}

/** A horizontal rule with a mono caption in the middle, such as "or". */
export function LabeledSeparator({ className, children, ...props }: LabeledSeparatorProps) {
  return (
    <div
      data-slot="labeled-separator"
      className={cn("grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3.5", className)}
      {...props}
    >
      <UISeparator decorative className="h-px bg-line-1" />
      <span className="font-mono text-[11px] leading-none font-medium tracking-[0.08em] text-fg-4 uppercase">
        {children}
      </span>
      <UISeparator decorative className="h-px bg-line-1" />
    </div>
  )
}
