import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import {
  NavigationMenu as UINavigationMenu,
  NavigationMenuContent as UINavigationMenuContent,
  NavigationMenuIndicator as UINavigationMenuIndicator,
  NavigationMenuLink as UINavigationMenuLink,
  NavigationMenuList as UINavigationMenuList,
  NavigationMenuTrigger as UINavigationMenuTrigger,
  NavigationMenuViewport as UINavigationMenuViewport
} from "@ui-sdk/react/navigation-menu"
import type { ComponentProps, ReactNode } from "react"
import { Icon } from "../../icons/icon.tsx"
import { cn } from "../../lib/cn.ts"

export {
  createNavigationMenuController,
  NavigationMenuItem,
  NavigationMenuLinkIcon
} from "@ui-sdk/react/navigation-menu"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }
type Slotted<T> = Omit<T, "className" | "children"> & { readonly className?: string; readonly children?: ReactNode }

/**
 * A site's main links, grouped into panels. Every panel opens in one glass viewport that resizes and slides between
 * sections, Resend-style, and a soft pill follows the pointer along the triggers. Give it an `aria-label`.
 */
export function NavigationMenu(
  { className, children, viewport = true, ...props }: Slotted<ComponentProps<typeof UINavigationMenu>> & {
    /** Renders the shared viewport and the hover pill. Turn it off to place each panel yourself. */
    readonly viewport?: boolean
  }
) {
  return (
    <UINavigationMenu {...props} className={cn("relative isolate", className)}>
      {children}
      {viewport && (
        <>
          <NavigationMenuIndicator />
          <NavigationMenuViewport />
        </>
      )}
    </UINavigationMenu>
  )
}

export function NavigationMenuList({ className, ...props }: Styled<ComponentProps<typeof UINavigationMenuList>>) {
  return (
    <UINavigationMenuList
      {...props}
      className={cn(
        "relative z-1 m-0 flex list-none flex-nowrap items-center p-0",
        "data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        className
      )}
    />
  )
}

const topLevelClass = [
  "inline-flex h-[34px] cursor-pointer items-center gap-[5px] rounded-[10px] border-0 bg-transparent px-3",
  "font-sans text-sm leading-none tracking-[-0.01em] whitespace-nowrap text-fg-2 no-underline",
  "transition-colors duration-(--duration-fast) ease-glide",
  "hover:text-fg-1 data-open:text-fg-1 data-current:text-fg-1",
  "focus-visible:outline-none focus-visible:focus-ring data-disabled:opacity-40"
].join(" ")

/** Opens its panel on hover or press, with a chevron that turns. */
export function NavigationMenuTrigger(
  { className, children, ...props }: Slotted<ComponentProps<typeof UINavigationMenuTrigger>>
) {
  return (
    <UINavigationMenuTrigger {...props} className={cn(topLevelClass, "group/nav-trigger", className)}>
      {children}
      <Icon
        icon={ArrowDown01Icon}
        size={13}
        className="text-fg-3 transition-[rotate,color] duration-(--duration-slow) ease-spring group-data-open/nav-trigger:rotate-180 group-data-open/nav-trigger:text-fg-1"
      />
    </UINavigationMenuTrigger>
  )
}

/** A panel. Its own width sets the viewport's; switching panels slides them 36px and resizes the glass. */
export function NavigationMenuContent(
  { className, ...props }: Styled<ComponentProps<typeof UINavigationMenuContent>>
) {
  return (
    <UINavigationMenuContent
      {...props}
      className={cn(
        "w-max max-w-[calc(100vw-32px)] p-2 outline-none",
        "in-data-[slot=navigation-menu-viewport]:absolute in-data-[slot=navigation-menu-viewport]:start-0 in-data-[slot=navigation-menu-viewport]:top-0",
        "in-data-[slot=navigation-menu-viewport]:max-h-(--panel-height) in-data-[slot=navigation-menu-viewport]:overflow-y-auto",
        "[transition:opacity_var(--duration-base)_var(--ease-glide),translate_var(--duration-slow)_var(--ease-swift),filter_var(--duration-base)_var(--ease-glide)]",
        "data-[motion=from-end]:data-starting-style:translate-x-9 data-[motion=to-end]:data-ending-style:translate-x-9",
        "data-[motion=from-start]:data-starting-style:-translate-x-9 data-[motion=to-start]:data-ending-style:-translate-x-9",
        "data-motion:data-starting-style:opacity-0 data-motion:data-starting-style:blur-[2px]",
        "data-motion:data-ending-style:opacity-0 data-motion:data-ending-style:blur-[2px]",
        "rtl:data-[motion=from-end]:data-starting-style:-translate-x-9 rtl:data-[motion=to-end]:data-ending-style:-translate-x-9",
        "rtl:data-[motion=from-start]:data-starting-style:translate-x-9 rtl:data-[motion=to-start]:data-ending-style:translate-x-9",
        className
      )}
    />
  )
}

/** The one glass panel that holds whichever section is open, following its size and position. */
export function NavigationMenuViewport(
  { className, sideOffset = 10, ...props }: Styled<ComponentProps<typeof UINavigationMenuViewport>>
) {
  return (
    <UINavigationMenuViewport
      sideOffset={sideOffset}
      {...props}
      className={cn(
        "[--panel-height:var(--available-height)] m-0 h-(--viewport-height) w-(--viewport-width) min-w-0 overflow-hidden",
        "rounded-[18px] border-0 p-0 text-fg-2 outline-none",
        "bg-[linear-gradient(180deg,rgb(28_28_32/0.95),rgb(15_15_17/0.97))] backdrop-blur-[24px] backdrop-saturate-150",
        "shadow-[var(--shadow-lift-3),inset_0_1px_0_rgb(255_255_255/0.06)] origin-(--transform-origin)",
        "[transition:width_var(--duration-slow)_var(--ease-swift),height_var(--duration-slow)_var(--ease-swift),left_var(--duration-slow)_var(--ease-swift),top_var(--duration-slow)_var(--ease-swift),opacity_var(--duration-base)_var(--ease-glide),scale_var(--duration-slow)_var(--ease-spring),filter_var(--duration-base)_var(--ease-glide)]",
        "data-starting-style:scale-96 data-starting-style:opacity-0 data-starting-style:blur-[4px]",
        "data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:blur-[4px]",
        "data-ending-style:duration-(--duration-fast) data-ending-style:ease-exit",
        className
      )}
    />
  )
}

/** The soft pill under the open trigger, or the current link, or whatever the pointer is on. */
export function NavigationMenuIndicator(
  { className, followHover = true, ...props }: Styled<ComponentProps<typeof UINavigationMenuIndicator>>
) {
  return (
    <UINavigationMenuIndicator
      followHover={followHover}
      {...props}
      className={cn(
        "pointer-events-none absolute z-0 rounded-[10px] bg-white/6 opacity-0 shadow-[inset_0_0_0_0.75px_var(--line-1)]",
        "top-(--active-item-top) left-(--active-item-left) h-(--active-item-height) w-(--active-item-width)",
        "[transition:left_var(--duration-base)_var(--ease-swift),width_var(--duration-base)_var(--ease-swift),top_var(--duration-base)_var(--ease-swift),opacity_var(--duration-fast)]",
        "data-visible:opacity-100",
        className
      )}
    />
  )
}

/** A top-level link beside the triggers. Inside panels, use `NavigationMenuCard` or `NavigationMenuFeature`. */
export function NavigationMenuLink({ className, ...props }: Styled<ComponentProps<typeof UINavigationMenuLink>>) {
  return <UINavigationMenuLink {...props} className={cn(topLevelClass, className)} />
}

/** A row in a mega panel: icon tile, title and a line of detail. */
export function NavigationMenuCard(
  { className, icon, title, description, ...props }:
    & Omit<Styled<ComponentProps<typeof UINavigationMenuLink>>, "title">
    & {
      readonly icon?: ReactNode
      readonly title: ReactNode
      readonly description?: ReactNode
    }
) {
  return (
    <UINavigationMenuLink
      {...props}
      className={cn(
        "grid grid-cols-[minmax(0,1fr)] items-center gap-x-3 gap-y-0.5 rounded-xl px-2.5 py-[9px] text-fg-1 no-underline outline-none",
        "transition-[background-color,box-shadow] duration-(--duration-fast)",
        "hover:bg-white/5 hover:shadow-[inset_0_0_0_0.75px_var(--line-1)] data-highlighted:bg-white/5",
        "focus-visible:shadow-[inset_0_0_0_1px_rgb(74_163_255/0.7),0_0_0_3px_rgb(74_163_255/0.18)]",
        icon !== undefined && "grid-cols-[34px_minmax(0,1fr)]",
        "group/nav-card",
        className
      )}
    >
      {icon !== undefined && (
        <span
          aria-hidden="true"
          className={cn(
            "row-span-2 grid size-[34px] place-items-center rounded-[10px] text-fg-2 transition-colors [&_svg]:size-4",
            "bg-linear-to-b from-ink-4 to-ink-2 shadow-[inset_0_0_0_0.75px_var(--line-2),var(--shadow-sheen)]",
            "group-hover/nav-card:text-fg-1"
          )}
        >
          {icon}
        </span>
      )}
      <span
        className={cn(
          "font-sans text-sm leading-[1.2] font-medium tracking-[-0.01em]",
          description === undefined && "row-span-2"
        )}
      >
        {title}
      </span>
      {description !== undefined && (
        <span className="font-body text-[12.5px] leading-[1.35] text-fg-3">{description}</span>
      )}
    </UINavigationMenuLink>
  )
}

/** The lit feature tile that opens a product panel: a serif line over a blue light pool. */
export function NavigationMenuFeature(
  { className, children, ...props }: Styled<ComponentProps<typeof UINavigationMenuLink>>
) {
  return (
    <UINavigationMenuLink
      {...props}
      className={cn(
        "relative grid min-h-[236px] content-end gap-1.5 overflow-hidden rounded-xl p-[18px] text-fg-1 no-underline outline-none",
        "bg-[radial-gradient(90%_70%_at_30%_0%,rgb(74_163_255/0.22),transparent_70%),radial-gradient(60%_60%_at_100%_100%,rgb(143_125_255/0.14),transparent_70%),linear-gradient(180deg,#121216,#0b0b0d)]",
        "shadow-[inset_0_0_0_0.75px_var(--line-2),var(--shadow-sheen)] transition-shadow duration-(--duration-base) ease-glide",
        "hover:shadow-[inset_0_0_0_0.75px_var(--line-3),var(--shadow-sheen),0_0_36px_-8px_rgb(74_163_255/0.35)]",
        "focus-visible:shadow-[inset_0_0_0_1px_rgb(74_163_255/0.7),0_0_0_3px_rgb(74_163_255/0.18)]",
        className
      )}
    >
      {children}
    </UINavigationMenuLink>
  )
}
