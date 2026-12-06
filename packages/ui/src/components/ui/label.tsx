import { Label as UILabel } from "@ui-sdk/react/label"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export interface LabelProps extends Omit<ComponentProps<typeof UILabel>, "className"> {
  readonly className?: string | undefined
}

/**
 * Names any control by `htmlFor` or by wrapping it, on ui-sdk's Label. Wrapping a checkbox, radio or switch lays the
 * control and its text out in a row.
 */
export function Label({ className, ...props }: LabelProps) {
  return (
    <UILabel
      {...props}
      className={cn(
        "inline-flex items-center gap-1.5 font-sans text-[13px] leading-[1.2] font-medium tracking-[-0.005em] text-fg-2",
        "has-[>[data-slot=checkbox],>[data-slot=radio],>[data-slot=switch]]:cursor-pointer",
        "has-[>[data-slot=checkbox],>[data-slot=radio],>[data-slot=switch]]:gap-2.5",
        "has-[>[data-slot=checkbox],>[data-slot=radio],>[data-slot=switch]]:text-sm",
        "has-[>[data-slot=checkbox],>[data-slot=radio],>[data-slot=switch]]:font-normal",
        "has-[>[data-slot=checkbox],>[data-slot=radio],>[data-slot=switch]]:text-fg-1",
        "has-[>[data-disabled]]:cursor-not-allowed has-[>[data-disabled]]:text-fg-4",
        className
      )}
    />
  )
}
