import {
  Tabs as UITabs,
  TabsIndicator as UITabsIndicator,
  TabsList as UITabsList,
  TabsPanel as UITabsPanel,
  TabsTab as UITabsTab,
  TabsTabIcon as UITabsTabIcon
} from "@ui-sdk/react/tabs"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

export { createTabsController } from "@ui-sdk/react/tabs"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }
type Slotted<T> = Omit<T, "className" | "children"> & { readonly className?: string; readonly children?: ReactNode }

export interface TabsProps extends Styled<ComponentProps<typeof UITabs>> {
  /** `pill`: a lit chip slides behind the selected tab. `underline`: a glowing line slides under it. */
  readonly variant?: "pill" | "underline"
}

export function Tabs({ className, variant = "pill", ...props }: TabsProps) {
  return (
    <UITabs
      data-variant={variant}
      {...props}
      className={cn(
        "group/tabs flex min-w-0 flex-col data-[orientation=vertical]:flex-row data-[orientation=vertical]:gap-5",
        className
      )}
    />
  )
}

/** The tabs, with the indicator that slides between them. Give it an `aria-label`. */
export function TabsList({ className, children, ...props }: Slotted<ComponentProps<typeof UITabsList>>) {
  return (
    <UITabsList
      {...props}
      className={cn(
        "relative isolate inline-flex max-w-full gap-0.5 self-start overflow-x-auto rounded-xl bg-white/3 p-[3px] [scrollbar-width:none]",
        "shadow-[inset_0_0_0_0.75px_var(--line-2)] data-[orientation=vertical]:min-w-[168px] data-[orientation=vertical]:flex-col",
        "group-data-[variant=underline]/tabs:flex group-data-[variant=underline]/tabs:gap-[22px] group-data-[variant=underline]/tabs:self-stretch",
        "group-data-[variant=underline]/tabs:rounded-none group-data-[variant=underline]/tabs:bg-transparent group-data-[variant=underline]/tabs:p-0",
        "group-data-[variant=underline]/tabs:shadow-[inset_0_-0.75px_0_var(--line-2)]",
        className
      )}
    >
      {children}
      <UITabsIndicator
        className={cn(
          "pointer-events-none absolute z-0 rounded-[9px] opacity-0 data-visible:opacity-100",
          "top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width)",
          "bg-linear-to-b from-white/10 to-white/5.5 shadow-[inset_0_1px_0_rgb(255_255_255/0.09),inset_0_0_0_0.75px_var(--line-2),0_1px_2px_rgb(0_0_0/0.5)]",
          "[transition:left_var(--duration-slow)_var(--ease-spring),width_var(--duration-slow)_var(--ease-spring),top_var(--duration-slow)_var(--ease-spring),height_var(--duration-slow)_var(--ease-spring),opacity_var(--duration-fast)]",
          "data-[activation-direction=none]:transition-none",
          "group-data-[variant=underline]/tabs:top-[calc(var(--active-tab-top)+var(--active-tab-height)-1.5px)] group-data-[variant=underline]/tabs:h-[1.5px]",
          "group-data-[variant=underline]/tabs:rounded-xs group-data-[variant=underline]/tabs:bg-fg-1 group-data-[variant=underline]/tabs:bg-none",
          "group-data-[variant=underline]/tabs:shadow-[0_0_12px_rgb(255_255_255/0.55),0_0_2px_rgb(255_255_255/0.8)]"
        )}
      />
    </UITabsList>
  )
}

export function TabsTab({ className, ...props }: Styled<ComponentProps<typeof UITabsTab>>) {
  return (
    <UITabsTab
      {...props}
      className={cn(
        "relative z-1 inline-flex h-[30px] shrink-0 cursor-pointer items-center justify-center gap-[7px] rounded-[9px] border-0 bg-transparent px-3",
        "font-sans text-[13px] leading-none font-medium tracking-[-0.01em] whitespace-nowrap text-fg-3 [&_svg]:size-3.5",
        "transition-[color,scale] duration-(--duration-fast) ease-glide hover:not-data-disabled:text-fg-2",
        "active:not-data-disabled:scale-97 active:duration-75 data-selected:text-fg-1 data-disabled:cursor-not-allowed data-disabled:opacity-35",
        "focus-visible:outline-none focus-visible:focus-ring",
        "data-[orientation=vertical]:h-[34px] data-[orientation=vertical]:justify-start",
        "group-data-[variant=underline]/tabs:h-[42px] group-data-[variant=underline]/tabs:rounded-md group-data-[variant=underline]/tabs:px-px",
        "group-data-[variant=underline]/tabs:text-sm group-data-[variant=underline]/tabs:font-normal",
        className
      )}
    />
  )
}

export function TabsTabIcon({ className, ...props }: Styled<ComponentProps<typeof UITabsTabIcon>>) {
  return <UITabsTabIcon {...props} className={cn("inline-flex shrink-0", className)} />
}

/** A panel; the new one fades and slides in from the side the selection moved toward. */
export function TabsPanel({ className, ...props }: Styled<ComponentProps<typeof UITabsPanel>>) {
  return (
    <UITabsPanel
      {...props}
      className={cn(
        "min-w-0 pt-4 text-fg-2 outline-none data-[orientation=vertical]:pt-0",
        "focus-visible:rounded-xl focus-visible:focus-ring",
        "[transition:opacity_var(--duration-base)_var(--ease-glide),translate_var(--duration-slow)_var(--ease-swift)]",
        "data-starting-style:opacity-0 data-starting-style:data-[activation-direction=right]:translate-x-3",
        "data-starting-style:data-[activation-direction=left]:-translate-x-3",
        "data-starting-style:data-[activation-direction=down]:translate-y-3 data-starting-style:data-[activation-direction=up]:-translate-y-3",
        className
      )}
    />
  )
}
