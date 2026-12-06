import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

/** The framed, scrollable box a table sits in: ink surface, hairline edge. */
export function TableContainer({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="table-container"
      className={cn(
        "relative w-full overflow-auto overscroll-contain rounded-[18px] bg-ink-1 shadow-hairline",
        "[scrollbar-color:var(--ink-5)_transparent] [scrollbar-width:thin]",
        "focus-visible:outline-none focus-visible:focus-ring",
        className
      )}
      {...props}
    />
  )
}

export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <table
      data-slot="table"
      className={cn("w-full border-separate border-spacing-0 text-[13px] tabular-nums", className)}
      {...props}
    />
  )
}

/** Sticky, blurred header. Put sortable labels in `TableSortButton`. */
export function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("sticky top-0 z-2", className)} {...props} />
}

export function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />
}

export function TableFooter({ className, ...props }: ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "font-mono text-xs text-fg-3 [&_td]:border-t-[0.75px] [&_td]:border-b-0 [&_td]:border-line-2",
        className
      )}
      {...props}
    />
  )
}

/** A body row: hover light, `data-selected` gets a blue wash and rail, `data-muted` greys every cell but the first. */
export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "h-12 transition-colors duration-(--duration-fast) ease-glide",
        "[tbody>&]:hover:bg-white/2.5",
        "data-selected:bg-active/6 data-selected:hover:bg-active/8 data-selected:[&>td:first-child]:shadow-[inset_2px_0_0_var(--active)]",
        "data-muted:[&>td:not(:first-child)]:text-fg-4",
        className
      )}
      {...props}
    />
  )
}

export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-[38px] px-3 text-left align-middle font-mono text-[11px] leading-none font-medium tracking-[0.06em] whitespace-nowrap text-fg-3 uppercase",
        "border-b-[0.75px] border-line-2 bg-[rgb(8_8_10/0.88)] backdrop-blur-md",
        "data-[align=end]:text-right",
        className
      )}
      {...props}
    />
  )
}

export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "overflow-hidden border-b-[0.75px] border-line-1 px-3 align-middle text-ellipsis whitespace-nowrap text-fg-2",
        "data-[align=end]:text-right",
        className
      )}
      {...props}
    />
  )
}

export function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("caption-bottom px-4 py-3 text-left text-xs text-fg-3", className)}
      {...props}
    />
  )
}

export interface TableSortButtonProps extends ComponentProps<"button"> {
  /** Current direction, or false when the column isn't sorted. */
  readonly sorted: false | "asc" | "desc"
}

/** A header label that sorts its column. The arrow points up for ascending and turns for descending. */
export function TableSortButton({ sorted, className, children, ...props }: TableSortButtonProps) {
  return (
    <button
      type="button"
      data-slot="table-sort-button"
      data-sorted={sorted === false ? undefined : sorted}
      className={cn(
        "group/sort -mx-1.5 inline-flex h-[26px] cursor-pointer items-center gap-1.5 rounded-md px-1.5",
        "[font:inherit] tracking-[inherit] text-inherit uppercase",
        "transition-[color,background] duration-(--duration-fast) ease-glide hover:bg-white/4 hover:text-fg-1",
        "data-sorted:text-fg-1 focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_rgb(74_163_255/0.55)]",
        "in-data-[align=end]:flex-row-reverse",
        className
      )}
      {...props}
    >
      {children}
      <svg
        viewBox="0 0 12 12"
        aria-hidden="true"
        className={cn(
          "size-3 opacity-50 transition-[transform,opacity] duration-(--duration-base) ease-spring",
          "group-hover/sort:opacity-80 group-data-sorted/sort:opacity-100 group-data-[sorted=desc]/sort:rotate-180"
        )}
      >
        <path
          d="M6 10V2M2.5 5.5 6 2l3.5 3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </button>
  )
}
