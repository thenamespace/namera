import { HugeiconsIcon, type HugeiconsIconProps, type IconSvgElement } from "@hugeicons/react"
import { cn } from "../lib/cn.ts"

export type { IconSvgElement }

export interface IconProps extends Omit<HugeiconsIconProps, "aria-label" | "aria-hidden" | "role"> {
  /** Accessible name. Without one the icon is decorative and hidden from assistive technology. */
  readonly label?: string
}

/**
 * An icon from the Namera set (`icons/set`), a Namera glyph (`icons/namera`) or any Hugeicons free icon.
 * 16px, a 1.5px stroke at every size, `currentColor`.
 */
export function Icon(
  { size = 16, strokeWidth = 1.5, absoluteStrokeWidth = true, label, className, ...props }: IconProps
) {
  return (
    <HugeiconsIcon
      size={size}
      strokeWidth={strokeWidth}
      absoluteStrokeWidth={absoluteStrokeWidth}
      color="currentColor"
      role={label === undefined ? undefined : "img"}
      aria-label={label}
      aria-hidden={label === undefined ? true : undefined}
      focusable="false"
      className={cn("shrink-0", className)}
      {...props}
    />
  )
}
