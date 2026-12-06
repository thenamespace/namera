import { renderElement, type RenderProp } from "@ui-sdk/react/primitive"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "./menu.tsx"

const crumbClass = [
  "inline-flex h-7 items-center gap-[7px] rounded-[7px] border-0 bg-transparent px-[7px]",
  "font-sans text-[13.5px] leading-none tracking-[-0.005em] whitespace-nowrap text-fg-3 no-underline",
  "transition-colors duration-(--duration-fast) [&_svg]:size-3.5"
].join(" ")

const interactiveCrumbClass =
  "cursor-pointer hover:bg-white/5 hover:text-fg-1 data-open:bg-white/5 data-open:text-fg-1 focus-visible:outline-none focus-visible:focus-ring"

/** Where you are: a `nav` landmark around an ordered list. */
export function Breadcrumb({ "aria-label": label = "Breadcrumb", ...props }: ComponentProps<"nav">) {
  return <nav data-slot="breadcrumb" aria-label={label} {...props} />
}

export function BreadcrumbList({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      {...props}
      className={cn("m-0 flex list-none flex-wrap items-center gap-y-0.5 p-0", className)}
    />
  )
}

export function BreadcrumbItem({ className, ...props }: ComponentProps<"li">) {
  return <li data-slot="breadcrumb-item" {...props} className={cn("inline-flex min-w-0 items-center", className)} />
}

/** A step back up the trail. `render` swaps the `<a>` for a router link. */
export function BreadcrumbLink(
  { className, render, ...props }: ComponentProps<"a"> & { readonly render?: RenderProp }
) {
  return renderElement(
    "a",
    { "data-slot": "breadcrumb-link", ...props, className: cn(crumbClass, interactiveCrumbClass, className) },
    render
  )
}

/** The current page. Not a link. */
export function BreadcrumbPage({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      {...props}
      className={cn(crumbClass, "cursor-default text-fg-1", className)}
    />
  )
}

/** A quiet slash between steps, hidden from screen readers. */
export function BreadcrumbSeparator({ className, children, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      {...props}
      className={cn("px-[3px] font-sans text-sm leading-none text-fg-4 select-none", className)}
    >
      {children ?? "/"}
    </li>
  )
}

export interface BreadcrumbCollapsedProps {
  /** The middle steps, opened as a menu from "…". */
  readonly items: ReadonlyArray<{ readonly label: ReactNode; readonly href: string; readonly key?: string }>
  readonly className?: string
}

/** Long trails keep their first and last steps; the middle opens as a menu. */
export function BreadcrumbCollapsed({ items, className }: BreadcrumbCollapsedProps) {
  return (
    <Menu>
      <MenuTrigger
        aria-label={`Show ${items.length} more ${items.length === 1 ? "level" : "levels"}`}
        className={cn(crumbClass, interactiveCrumbClass, "min-w-7 justify-center tracking-[0.1em]", className)}
      >
        …
      </MenuTrigger>
      <MenuContent side="bottom" align="start" className="min-w-[180px]">
        {items.map((item) => (
          <MenuItem
            key={item.key ?? item.href}
            render={({ children, ...linkProps }) => <a {...linkProps} href={item.href}>{children}</a>}
          >
            {item.label}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  )
}
