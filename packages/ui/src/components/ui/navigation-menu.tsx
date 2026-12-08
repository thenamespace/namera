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
import { type ComponentProps, type ReactNode, useState } from "react"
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
 * A site's main links, grouped into panels. Every panel opens in one opaque viewport that resizes and slides between
 * sections, Resend-style, and a soft pill follows the pointer along the triggers. Give it an `aria-label`.
 */
export function NavigationMenu(
  { className, children, viewport = true, anchor = "trigger", ...props }:
    & Slotted<ComponentProps<typeof UINavigationMenu>>
    & {
      /** Renders the shared viewport and the hover pill. Turn it off to place each panel yourself. */
      readonly viewport?: boolean
      /**
       * Where the viewport opens: under the open trigger, or always centred under the whole menu, so only its
       * content and size change between sections, as on Resend.
       */
      readonly anchor?: "trigger" | "menu"
    }
) {
  const [root, setRoot] = useState<HTMLElement | null>(null)
  return (
    <UINavigationMenu {...props} ref={setRoot} className={cn("relative isolate", className)}>
      {children}
      {viewport && (
        <>
          <NavigationMenuIndicator />
          {anchor === "menu" && root !== null ?
            <NavigationMenuViewport anchor={root} align="center" /> :
            <NavigationMenuViewport />}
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
  "focus-visible:focus-ring data-disabled:opacity-40"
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

/** A panel. Its own width sets the viewport's; switching panels slides them 36px and resizes the panel. */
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
        "[transition:opacity_var(--duration-base)_var(--ease-glide),translate_var(--duration-slow)_var(--ease-swift)]",
        "data-[motion=from-end]:data-starting-style:translate-x-9 data-[motion=to-end]:data-ending-style:translate-x-9",
        "data-[motion=from-start]:data-starting-style:-translate-x-9 data-[motion=to-start]:data-ending-style:-translate-x-9",
        "data-motion:data-starting-style:opacity-0",
        "data-motion:data-ending-style:opacity-0",
        "rtl:data-[motion=from-end]:data-starting-style:-translate-x-9 rtl:data-[motion=to-end]:data-ending-style:-translate-x-9",
        "rtl:data-[motion=from-start]:data-starting-style:translate-x-9 rtl:data-[motion=to-start]:data-ending-style:translate-x-9",
        className
      )}
    />
  )
}

/** The one panel that holds whichever section is open, following its size and position. */
export function NavigationMenuViewport(
  { className, sideOffset = 10, ...props }: Styled<ComponentProps<typeof UINavigationMenuViewport>>
) {
  return (
    <UINavigationMenuViewport
      sideOffset={sideOffset}
      {...props}
      className={cn(
        "[--panel-height:var(--available-height)] m-0 h-(--viewport-height) w-(--viewport-width) min-w-0 overflow-hidden",
        "surface-float rounded-2xl border-0 p-0 text-fg-2 outline-none origin-(--transform-origin)",
        "[transition:width_var(--duration-slow)_var(--ease-swift),height_var(--duration-slow)_var(--ease-swift),left_var(--duration-slow)_var(--ease-swift),top_var(--duration-slow)_var(--ease-swift),opacity_var(--duration-base)_var(--ease-glide),scale_var(--duration-slow)_var(--ease-spring)]",
        "data-starting-style:scale-96 data-starting-style:opacity-0",
        "data-ending-style:scale-96 data-ending-style:opacity-0",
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
        "pointer-events-none absolute z-0 rounded-[10px] bg-ink-3 opacity-0",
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
        "hover:bg-ink-3 data-highlighted:bg-ink-3",
        "focus-visible:shadow-[inset_0_0_0_1px_var(--line-3),0_0_0_3px_rgb(202_236_255/0.1)]",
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
            "control",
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

/** The feature tile that opens a product panel: a serif line on an opaque panel. */
export function NavigationMenuFeature(
  { className, children, ...props }: Styled<ComponentProps<typeof UINavigationMenuLink>>
) {
  return (
    <UINavigationMenuLink
      {...props}
      className={cn(
        "relative grid min-h-[236px] content-end gap-1.5 overflow-hidden rounded-xl p-[18px] text-fg-1 no-underline outline-none",
        "bg-ink-2 shadow-[inset_0_0_0_1px_var(--line-2)] transition-[background-color,box-shadow] duration-(--duration-base) ease-glide",
        "hover:bg-ink-3 hover:shadow-[inset_0_0_0_1px_var(--line-3)]",
        "focus-visible:shadow-[inset_0_0_0_1px_var(--line-3),0_0_0_3px_rgb(202_236_255/0.1)]",
        className
      )}
    >
      {children}
    </UINavigationMenuLink>
  )
}
