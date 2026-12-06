import { Menubar as UIMenubar } from "@ui-sdk/react/menubar"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export { createMenubarController } from "@ui-sdk/react/menubar"

/**
 * One tab stop for an app's menus: arrow keys move between them, and pointing at another trigger switches the open
 * one. Put `Menu`s from `./menu` inside; their triggers take the bar's look.
 */
export function Menubar(
  { className, ...props }: Omit<ComponentProps<typeof UIMenubar>, "className"> & { readonly className?: string }
) {
  return (
    <UIMenubar
      {...props}
      className={cn(
        "flex items-center gap-0.5 rounded-xl p-[3px] data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        "bg-white/2.5 shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.03)] data-disabled:opacity-45",
        // Only the bar's own triggers: a submenu trigger inside a menu keeps the menu's look.
        "[&>[data-slot=menu-trigger]]:h-[30px] [&>[data-slot=menu-trigger]]:cursor-default [&>[data-slot=menu-trigger]]:rounded-[9px]",
        "[&>[data-slot=menu-trigger]]:border-0 [&>[data-slot=menu-trigger]]:bg-transparent [&>[data-slot=menu-trigger]]:px-[11px]",
        "[&>[data-slot=menu-trigger]]:font-sans [&>[data-slot=menu-trigger]]:text-[13.5px] [&>[data-slot=menu-trigger]]:font-[450] [&>[data-slot=menu-trigger]]:tracking-[-0.01em] [&>[data-slot=menu-trigger]]:text-fg-2",
        "[&>[data-slot=menu-trigger]]:transition-colors [&>[data-slot=menu-trigger]]:duration-(--duration-fast)",
        "[&>[data-slot=menu-trigger]:hover]:bg-white/5 [&>[data-slot=menu-trigger]:hover]:text-fg-1",
        "[&>[data-slot=menu-trigger][data-open]]:bg-white/8 [&>[data-slot=menu-trigger][data-open]]:text-fg-1",
        "[&>[data-slot=menu-trigger][data-open]]:shadow-[inset_0_0_0_0.75px_var(--line-1),inset_0_1px_0_rgb(255_255_255/0.05)]",
        "[&>[data-slot=menu-trigger]:focus-visible]:outline-none [&>[data-slot=menu-trigger]:focus-visible]:focus-ring",
        className
      )}
    />
  )
}
