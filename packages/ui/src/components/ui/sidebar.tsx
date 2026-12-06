import { SidebarLeftIcon } from "@hugeicons/core-free-icons"
import { renderElement, type RenderProp } from "@ui-sdk/react/primitive"
import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts"
import {
  type ComponentProps,
  createContext,
  type CSSProperties,
  type ReactNode,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore
} from "react"
import { Icon } from "../../icons/icon.tsx"
import { cn } from "../../lib/cn.ts"
import { Drawer, DrawerContent, DrawerTitle } from "./drawer.tsx"
import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "./tooltip.tsx"

const SHORTCUT = "mod+b"

interface SidebarState {
  /** Expanded on desktop; `false` is the icon rail. */
  readonly open: boolean
  readonly setOpen: (open: boolean) => void
  /** Below the breakpoint the sidebar is a drawer from the left. */
  readonly isMobile: boolean
  readonly openMobile: boolean
  readonly setOpenMobile: (open: boolean) => void
  /** Collapses or expands on desktop, opens or closes the drawer on mobile. */
  readonly toggle: () => void
}

const SidebarContext = createContext<SidebarState | null>(null)

/** Whether the query matches; false on the server and where `matchMedia` is missing. */
function useMatches(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      if (typeof window.matchMedia !== "function") return () => {}
      const list = window.matchMedia(query)
      list.addEventListener("change", onChange)
      return () => list.removeEventListener("change", onChange)
    },
    () => typeof window.matchMedia === "function" && window.matchMedia(query).matches,
    () => false
  )
}

export function useSidebar(): SidebarState {
  const state = useContext(SidebarContext)
  if (state === null) throw new Error("useSidebar must be used inside a SidebarProvider")
  return state
}

export interface SidebarProviderProps extends ComponentProps<"div"> {
  readonly open?: boolean
  readonly defaultOpen?: boolean
  readonly onOpenChange?: (open: boolean) => void
  /** The media query under which the sidebar becomes a drawer. */
  readonly mobileQuery?: string
}

/**
 * Holds the sidebar's state and lays the app out beside it. ⌘B (Ctrl+B elsewhere) collapses it to an icon rail on
 * desktop and opens it as a drawer on mobile.
 */
export function SidebarProvider(
  {
    open: openProp,
    defaultOpen = true,
    onOpenChange,
    mobileQuery = "(max-width: 767px)",
    className,
    style,
    ...props
  }: SidebarProviderProps
) {
  const isMobile = useMatches(mobileQuery)
  const [uncontrolled, setUncontrolled] = useState(defaultOpen)
  const [openMobile, setOpenMobile] = useState(false)
  const open = openProp ?? uncontrolled

  const state = useMemo<SidebarState>(() => {
    const setOpen = (next: boolean) => {
      setUncontrolled(next)
      onOpenChange?.(next)
    }
    return {
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggle: () => (isMobile ? setOpenMobile(!openMobile) : setOpen(!open))
    }
  }, [open, isMobile, openMobile, onOpenChange])

  useShortcut(SHORTCUT, state.toggle, { description: "Toggle sidebar" })

  return (
    <SidebarContext value={state}>
      <div
        data-slot="sidebar-wrapper"
        {...props}
        style={{ "--sidebar-width": "248px", "--sidebar-width-icon": "60px", ...style } as CSSProperties}
        className={cn("group/sidebar-wrapper flex min-h-svh w-full bg-ink-0", className)}
      />
    </SidebarContext>
  )
}

const panelClass = "flex h-full w-full flex-col overflow-hidden bg-linear-to-b from-ink-1 to-ink-0 to-60% text-fg-3"

/**
 * The app's sidebar: a column of groups, header and footer. On desktop its width animates between
 * `--sidebar-width` and the `--sidebar-width-icon` rail; on mobile it is a drawer from the left.
 */
export function Sidebar({ className, children, "aria-label": label = "App", ...props }: ComponentProps<"aside">) {
  const { open, isMobile, openMobile, setOpenMobile } = useSidebar()

  if (isMobile) {
    return (
      <Drawer side="left" open={openMobile} onOpenChange={setOpenMobile}>
        <DrawerContent variant="attached" className="w-[284px] rounded-r-[22px]">
          <DrawerTitle className="sr-only">{label}</DrawerTitle>
          <nav
            aria-label={label}
            data-slot="sidebar"
            data-state="expanded"
            className={cn(panelClass, "group/sidebar bg-none", className)}
          >
            {children}
          </nav>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <aside
      data-slot="sidebar"
      data-state={open ? "expanded" : "collapsed"}
      aria-label={label}
      {...props}
      className={cn(
        panelClass,
        "group/sidebar sticky top-0 h-svh w-(--sidebar-width) shrink-0 border-r-[0.75px] border-line-1",
        "transition-[width] duration-(--duration-slow) ease-swift data-[state=collapsed]:w-(--sidebar-width-icon)",
        className
      )}
    >
      {children}
    </aside>
  )
}

/** The button that collapses or expands the sidebar, with its shortcut in a tooltip. */
export function SidebarTrigger({ className, onClick, ...props }: ComponentProps<"button">) {
  const { open, isMobile, openMobile, toggle } = useSidebar()
  const expanded = isMobile ? openMobile : open
  const hint = useShortcutHint(SHORTCUT)
  return (
    <Tooltip shortcut={SHORTCUT}>
      <TooltipTrigger
        render={
          <button
            type="button"
            data-slot="sidebar-trigger"
            aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
            aria-expanded={expanded}
            aria-keyshortcuts={hint.ariaKeyshortcuts}
            {...props}
            onClick={(event) => {
              onClick?.(event)
              toggle()
            }}
            className={cn(
              "grid size-8 shrink-0 cursor-pointer place-items-center rounded-[9px] border-0 bg-transparent p-0 text-fg-3",
              "transition-colors duration-(--duration-fast) hover:bg-white/6 hover:text-fg-1 focus-visible:outline-none focus-visible:focus-ring",
              className
            )}
          />
        }
      >
        <Icon icon={SidebarLeftIcon} size={16} />
      </TooltipTrigger>
      <TooltipContent side="right">
        {expanded ? "Collapse" : "Expand"}
        <TooltipShortcut />
      </TooltipContent>
    </Tooltip>
  )
}

/** A thin strip on the sidebar's edge: pressing it toggles the rail. */
export function SidebarRail({ className, ...props }: ComponentProps<"button">) {
  const { open, toggle } = useSidebar()
  return (
    <button
      type="button"
      data-slot="sidebar-rail"
      aria-label={open ? "Collapse sidebar" : "Expand sidebar"}
      tabIndex={-1}
      {...props}
      onClick={toggle}
      className={cn(
        "absolute inset-y-0 -right-2 z-10 hidden w-4 cursor-ew-resize border-0 bg-transparent p-0 sm:block",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-transparent after:transition-colors after:content-['']",
        "hover:after:bg-line-3",
        className
      )}
    />
  )
}

/** The page beside the sidebar. */
export function SidebarInset({ className, ...props }: ComponentProps<"main">) {
  return (
    <main data-slot="sidebar-inset" {...props} className={cn("relative flex min-w-0 flex-1 flex-col", className)} />
  )
}

export function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      {...props}
      className={cn(
        "flex h-14 shrink-0 items-center gap-2 ps-5 pe-3 group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-3",
        className
      )}
    />
  )
}

/** The scrolling middle. */
export function SidebarContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      {...props}
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-3 pt-1 pb-3 [scrollbar-width:none]",
        className
      )}
    />
  )
}

export function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      {...props}
      className={cn("grid shrink-0 gap-2.5 border-t-[0.75px] border-line-1 p-3", className)}
    />
  )
}

export function SidebarGroup({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="sidebar-group" {...props} className={cn("grid gap-px py-2", className)} />
}

/** Fades out in the rail, leaving a hairline in its place. */
export function SidebarGroupLabel({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-label"
      {...props}
      className={cn(
        "h-[26px] px-2.5 pt-[9px] font-mono text-[10.5px] leading-none font-medium tracking-[0.08em] whitespace-nowrap text-fg-4 uppercase",
        "transition-[height,padding] duration-(--duration-slow) ease-swift",
        "group-data-[state=collapsed]/sidebar:h-[13px] group-data-[state=collapsed]/sidebar:p-0",
        "after:mx-1.5 after:mt-1.5 after:block after:h-[0.75px] after:bg-line-1 after:opacity-0 after:transition-opacity after:content-['']",
        "group-data-[state=collapsed]/sidebar:after:opacity-100",
        className
      )}
    >
      <span className="transition-opacity delay-80 duration-(--duration-base) group-data-[state=collapsed]/sidebar:opacity-0 group-data-[state=collapsed]/sidebar:delay-0">
        {children}
      </span>
    </div>
  )
}

export function SidebarMenu({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" {...props} className={cn("m-0 grid list-none gap-px p-0", className)} />
}

export function SidebarMenuItem({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" {...props} className={cn("relative", className)} />
}

export interface SidebarMenuButtonProps extends ComponentProps<"button"> {
  /** Marks the current page: `aria-current="page"`, the lit row and the bar on the edge. */
  readonly isActive?: boolean
  /** Names the item in the rail, where only its icon shows. */
  readonly tooltip?: ReactNode
  /** Swaps the `<button>` for a link, like `render={<a href="/sessions" />}`. */
  readonly render?: RenderProp
}

/** A row: an icon, a label that fades out in the rail, and optional count or badge. */
export function SidebarMenuButton({ isActive = false, tooltip, render, className, ...props }: SidebarMenuButtonProps) {
  const { open, isMobile } = useSidebar()
  const rowProps = {
    "data-slot": "sidebar-menu-button",
    "data-active": isActive ? "" : undefined,
    "aria-current": isActive ? "page" : undefined,
    type: render === undefined ? "button" : undefined,
    ...props,
    className: cn(
      "relative flex h-8 w-full cursor-pointer items-center gap-2.5 overflow-hidden rounded-[9px] border-0 bg-transparent ps-2.5 pe-2 text-start",
      "font-sans text-[13.5px] leading-none whitespace-nowrap text-fg-3 no-underline",
      "transition-[color,background-color,width] duration-(--duration-fast) [transition-duration:var(--duration-fast),var(--duration-fast),var(--duration-slow)] ease-swift",
      "hover:bg-white/3.5 hover:text-fg-1 active:bg-white/6 focus-visible:outline-none focus-visible:focus-ring",
      "[&>svg]:size-4 [&>svg]:shrink-0",
      "data-active:bg-white/6 data-active:text-fg-1 data-active:shadow-[inset_0_0_0_0.75px_var(--line-1),inset_0_1px_0_rgb(255_255_255/0.04)]",
      "group-data-[state=collapsed]/sidebar:w-9",
      "[&>span:not([data-slot=sidebar-menu-badge])]:transition-opacity [&>span:not([data-slot=sidebar-menu-badge])]:delay-80 [&>span:not([data-slot=sidebar-menu-badge])]:duration-(--duration-base)",
      "group-data-[state=collapsed]/sidebar:[&>span:not([data-slot=sidebar-menu-badge])]:opacity-0 group-data-[state=collapsed]/sidebar:[&>span:not([data-slot=sidebar-menu-badge])]:delay-0",
      className
    )
  }
  const bar = isActive && (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-2 bottom-2 -left-3 w-0.5 rounded-r-xs bg-fg-1 shadow-[0_0_10px_rgb(255_255_255/0.6)]"
    />
  )

  if (tooltip === undefined) {
    return (
      <>
        {bar}
        {renderElement("button", rowProps, render)}
      </>
    )
  }
  return (
    <>
      {bar}
      <Tooltip disabled={open || isMobile}>
        <TooltipTrigger render={renderElement("button", rowProps, render)} />
        <TooltipContent side="right">{tooltip}</TooltipContent>
      </Tooltip>
    </>
  )
}

/** A label inside a row; fades out in the rail. */
export function SidebarMenuLabel({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="sidebar-menu-label" {...props} className={cn("min-w-0 flex-1 truncate", className)} />
}

/** A tabular count at the end of a row, or a red badge for denials that shrinks to a dot in the rail. */
export function SidebarMenuBadge(
  { className, tone = "count", ...props }: ComponentProps<"span"> & { readonly tone?: "count" | "deny" }
) {
  return (
    <span
      data-slot={tone === "deny" ? "sidebar-menu-badge" : "sidebar-menu-count"}
      {...props}
      className={cn(
        tone === "count" && "ms-auto font-mono text-xs leading-none text-fg-4 tabular-nums",
        tone === "deny" && [
          "ms-auto inline-grid h-[18px] min-w-[18px] place-items-center rounded-[9px] bg-deny/12 px-[5px]",
          "font-sans text-[11px] leading-none font-medium text-[#ffb3b6] tabular-nums shadow-[inset_0_0_0_0.75px_rgb(255_97_102/0.3)]",
          "transition-all duration-(--duration-base) ease-swift",
          "group-data-[state=collapsed]/sidebar:absolute group-data-[state=collapsed]/sidebar:top-1.5 group-data-[state=collapsed]/sidebar:left-[22px]",
          "group-data-[state=collapsed]/sidebar:size-[7px] group-data-[state=collapsed]/sidebar:min-w-[7px] group-data-[state=collapsed]/sidebar:p-0",
          "group-data-[state=collapsed]/sidebar:bg-deny group-data-[state=collapsed]/sidebar:text-[0px] group-data-[state=collapsed]/sidebar:text-transparent",
          "group-data-[state=collapsed]/sidebar:shadow-[0_0_0_2px_var(--ink-1),0_0_6px_var(--deny)]"
        ],
        className
      )}
    />
  )
}
