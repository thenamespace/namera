import { Toggle as UIToggle, ToggleGroup as UIToggleGroup, ToggleIcon as UIToggleIcon } from "@ui-sdk/react/toggle"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

export interface ToggleProps extends Styled<ComponentProps<typeof UIToggle>> {
  /** `"warn"` colours the pressed state amber, for toggles that pause or hold something. */
  readonly tone?: "warn"
}

/** A pressed / unpressed button on ui-sdk's Toggle: quiet ink, glass while pressed. Label icon-only toggles. */
export function Toggle({ className, tone, ...props }: ToggleProps) {
  return (
    <UIToggle
      {...props}
      {...(tone === undefined ? {} : { "data-tone": tone })}
      className={cn(
        "group/toggle relative inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-2.5",
        "font-sans text-[13px] leading-none font-medium text-fg-3 [&_svg]:size-4",
        "transition-[color,background,box-shadow,scale] duration-(--duration-fast) ease-spring active:scale-94 active:duration-75 active:ease-press",
        "hover:not-data-disabled:not-aria-disabled:bg-white/5 hover:not-data-disabled:not-aria-disabled:text-fg-1",
        "focus-visible:outline-none focus-visible:focus-ring",
        "data-pressed:glass data-pressed:text-fg-1 data-[tone=warn]:data-pressed:text-warn",
        "data-disabled:cursor-not-allowed data-disabled:opacity-35 aria-disabled:cursor-not-allowed aria-disabled:opacity-35",
        "in-data-[slot=toggle-group]:h-8 in-data-[slot=toggle-group]:min-w-8 in-data-[slot=toggle-group]:rounded-[9px]",
        className
      )}
    />
  )
}

/** Holds a toggle's icon and hides it from screen readers; pops when the toggle is pressed. */
export function ToggleIcon({ className, ...props }: Styled<ComponentProps<typeof UIToggleIcon>>) {
  return (
    <UIToggleIcon
      {...props}
      className={cn(
        "inline-grid place-items-center group-data-pressed/toggle:animate-in group-data-pressed/toggle:zoom-in-75 group-data-pressed/toggle:duration-300 group-data-pressed/toggle:ease-spring",
        className
      )}
    />
  )
}

/** Toggles that share one tab stop; `multiple` lets several be pressed. */
export function ToggleGroup({ className, ...props }: Styled<ComponentProps<typeof UIToggleGroup>>) {
  return (
    <UIToggleGroup
      {...props}
      className={cn(
        "inline-flex gap-0.5 rounded-[13px] bg-ink-1 p-[3px] shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_2px_rgb(0_0_0/0.5)]",
        "data-[orientation=vertical]:flex-col",
        className
      )}
    />
  )
}
