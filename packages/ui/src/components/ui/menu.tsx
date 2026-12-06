import { ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import {
  MenuCheckboxItem as UIMenuCheckboxItem,
  MenuContent as UIMenuContent,
  MenuContextTrigger,
  MenuGroupLabel as UIMenuGroupLabel,
  MenuItem as UIMenuItem,
  MenuItemIcon as UIMenuItemIcon,
  MenuItemIndicator as UIMenuItemIndicator,
  MenuRadioItem as UIMenuRadioItem,
  MenuSeparator as UIMenuSeparator,
  MenuShortcut as UIMenuShortcut,
  MenuSubContent as UIMenuSubContent,
  MenuSubTrigger as UIMenuSubTrigger,
  MenuTrigger
} from "@ui-sdk/react/menu"
import type { ComponentProps, ReactNode } from "react"
import { Icon } from "../../icons/icon.tsx"
import { cn } from "../../lib/cn.ts"
import { groupLabel, listItem, popupMotion, popupSurface } from "../../lib/overlay.ts"

export { createMenuController, Menu, MenuContextTrigger, MenuGroup, MenuRadioGroup, MenuSub } from "@ui-sdk/react/menu"
export { MenuTrigger }
export type { MenuData } from "@ui-sdk/react/menu"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }
type Slotted<T> = Omit<T, "className" | "children"> & { readonly className?: string; readonly children?: ReactNode }

/** The glass list, for menus and their submenus. On small touch screens with `presentation="auto"`, a sheet. */
export const menuContentClass = cn(
  popupSurface,
  popupMotion,
  "max-h-(--available-height) min-w-[220px] overflow-y-auto overscroll-contain p-[5px] font-sans text-[13.5px] leading-none",
  "data-nested:min-w-[180px]",
  "data-[presentation=sheet]:rounded-t-3xl data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:p-2",
  "data-[presentation=sheet]:pb-[max(8px,env(safe-area-inset-bottom))]"
)

/** Items that check: room on the left for the indicator. */
const checkItemClass = cn(listItem, "ps-8")

export function MenuContent({ className, sideOffset = 6, ...props }: Styled<ComponentProps<typeof UIMenuContent>>) {
  return <UIMenuContent sideOffset={sideOffset} {...props} className={cn(menuContentClass, className)} />
}

export function MenuSubContent({ className, ...props }: Styled<ComponentProps<typeof UIMenuSubContent>>) {
  return <UIMenuSubContent {...props} className={cn(menuContentClass, className)} />
}

/** An action. `destructive` paints it red, for Revoke and Delete. */
export function MenuItem({ className, ...props }: Styled<ComponentProps<typeof UIMenuItem>>) {
  return (
    <UIMenuItem
      {...props}
      className={cn(
        listItem,
        "data-destructive:text-[#ff8a8e] data-destructive:[&_svg]:text-current",
        "data-destructive:data-highlighted:bg-deny/12 data-destructive:data-highlighted:text-[#ffb3b6]",
        "data-destructive:data-highlighted:shadow-[inset_0_0_0_0.75px_rgb(255_97_102/0.22)] data-destructive:data-highlighted:[&_svg]:text-current",
        className
      )}
    />
  )
}

/** A decorative icon: screen readers and typeahead skip it. */
export function MenuItemIcon({ className, ...props }: Styled<ComponentProps<typeof UIMenuItemIcon>>) {
  return <UIMenuItemIcon {...props} className={cn("inline-flex shrink-0", className)} />
}

/** The item's `shortcut`, as `⌘C` on Apple platforms and `Ctrl+C` elsewhere. */
export function MenuShortcut({ className, ...props }: Styled<ComponentProps<typeof UIMenuShortcut>>) {
  return (
    <UIMenuShortcut
      {...props}
      className={cn(
        "ms-auto ps-4 font-sans text-xs leading-none tracking-[0.04em] text-fg-4 in-data-highlighted:text-fg-3",
        className
      )}
    />
  )
}

export function MenuCheckboxItem(
  { className, children, ...props }: Slotted<ComponentProps<typeof UIMenuCheckboxItem>>
) {
  return (
    <UIMenuCheckboxItem {...props} className={cn(checkItemClass, className)}>
      <UIMenuItemIndicator className="absolute start-2.5 flex text-fg-1 [&_svg]:text-fg-1">
        <Icon icon={Tick02Icon} size={14} />
      </UIMenuItemIndicator>
      {children}
    </UIMenuCheckboxItem>
  )
}

export function MenuRadioItem({ className, children, ...props }: Slotted<ComponentProps<typeof UIMenuRadioItem>>) {
  return (
    <UIMenuRadioItem {...props} className={cn(checkItemClass, className)}>
      <UIMenuItemIndicator className="absolute start-2.5 grid size-3.5 place-items-center">
        <span className="size-[7px] rounded-full bg-fg-1 shadow-[0_0_6px_rgb(255_255_255/0.5)]" />
      </UIMenuItemIndicator>
      {children}
    </UIMenuRadioItem>
  )
}

export function MenuGroupLabel({ className, ...props }: Styled<ComponentProps<typeof UIMenuGroupLabel>>) {
  return <UIMenuGroupLabel {...props} className={cn(groupLabel, className)} />
}

export function MenuSeparator({ className, ...props }: Styled<ComponentProps<typeof UIMenuSeparator>>) {
  return <UIMenuSeparator {...props} className={cn("-mx-[5px] my-[5px] h-[0.75px] bg-line-1", className)} />
}

/** Opens a submenu, with the chevron that says so. */
export function MenuSubTrigger({ className, children, ...props }: Slotted<ComponentProps<typeof UIMenuSubTrigger>>) {
  return (
    <UIMenuSubTrigger
      {...props}
      className={cn(
        listItem,
        "w-full border-0 bg-transparent text-start data-open:bg-white/6 data-open:text-fg-1 data-open:[&_svg]:text-fg-1",
        className
      )}
    >
      {children}
      <Icon
        icon={ArrowRight01Icon}
        size={14}
        className="ms-auto size-3.5! rtl:rotate-180"
      />
    </UIMenuSubTrigger>
  )
}

const iconTriggerClass = [
  "inline-grid size-[30px] cursor-pointer place-items-center rounded-[9px] border-0 bg-transparent p-0 text-fg-3",
  "transition-[color,background-color,transform] duration-(--duration-fast) hover:bg-white/6 hover:text-fg-1",
  "active:scale-94 active:duration-75 not-active:ease-spring",
  "data-open:bg-white/8 data-open:text-fg-1 data-open:shadow-[inset_0_0_0_0.75px_var(--line-2)]",
  "focus-visible:outline-none focus-visible:focus-ring [&_svg]:size-4"
].join(" ")

/** A quiet "⋯" button that opens the menu, for row actions. Give it an `aria-label`. */
export function MenuIconTrigger({ className, ...props }: Styled<ComponentProps<typeof MenuTrigger>>) {
  return <MenuTrigger {...props} className={cn(iconTriggerClass, className)} />
}

/** Right-click, long press, Shift+F10 or the context-menu key opens the menu here. Give it a tab stop. */
export const ContextMenuTrigger = MenuContextTrigger
export { Menu as ContextMenu } from "@ui-sdk/react/menu"
