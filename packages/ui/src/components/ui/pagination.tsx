import {
  ArrowLeft01Icon,
  ArrowLeftDoubleIcon,
  ArrowRight01Icon,
  ArrowRightDoubleIcon,
  MoreHorizontalIcon
} from "@hugeicons/core-free-icons"
import {
  Pagination as UIPagination,
  PaginationEllipsis as UIPaginationEllipsis,
  PaginationFirst as UIPaginationFirst,
  PaginationItem as UIPaginationItem,
  PaginationLast as UIPaginationLast,
  PaginationLink as UIPaginationLink,
  PaginationList as UIPaginationList,
  PaginationNext as UIPaginationNext,
  PaginationPrevious as UIPaginationPrevious
} from "@ui-sdk/react/pagination"
import type { ComponentProps } from "react"
import { Icon } from "../../icons/icon.tsx"
import { cn } from "../../lib/cn.ts"

export { createPaginationController, paginationRange } from "@ui-sdk/react/pagination"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

const stepClass = [
  "relative isolate inline-flex h-[34px] min-w-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border-0 bg-transparent px-[9px]",
  "font-sans text-[13px] leading-none font-medium tracking-[-0.01em] text-fg-3 tabular-nums no-underline [&_svg]:size-[15px]",
  "transition-[color,background-color,scale] duration-(--duration-fast) ease-press",
  "hover:not-data-disabled:bg-white/5 hover:not-data-disabled:text-fg-1 active:not-data-disabled:scale-96 active:duration-75",
  "focus-visible:outline-none focus-visible:focus-ring data-disabled:cursor-not-allowed data-disabled:opacity-30"
].join(" ")

/** Pages of a list. Give it an `aria-label`; with `getHref` the parts are links, otherwise buttons. */
export function Pagination({ className, ...props }: Styled<ComponentProps<typeof UIPagination>>) {
  return <UIPagination {...props} className={cn("flex", className)} />
}

/** Its children function gets `items`: page numbers and `"ellipsis-start"` / `"ellipsis-end"`. */
export function PaginationList({ className, ...props }: Styled<ComponentProps<typeof UIPaginationList>>) {
  return (
    <UIPaginationList {...props} className={cn("m-0 flex list-none flex-nowrap items-center gap-0.5 p-0", className)} />
  )
}

export function PaginationItem({ className, ...props }: Styled<ComponentProps<typeof UIPaginationItem>>) {
  return <UIPaginationItem {...props} className={cn("flex", className)} />
}

/** A page. The current one sits on the lit chip. */
export function PaginationLink({ className, ...props }: Styled<ComponentProps<typeof UIPaginationLink>>) {
  return (
    <UIPaginationLink
      {...props}
      className={cn(
        stepClass,
        "data-current:text-fg-1 data-current:bg-linear-to-b data-current:from-white/10 data-current:to-white/5.5",
        "data-current:shadow-[inset_0_1px_0_rgb(255_255_255/0.09),inset_0_0_0_0.75px_var(--line-2),0_1px_2px_rgb(0_0_0/0.5)]",
        className
      )}
    />
  )
}

export function PaginationPrevious(
  { className, children, ...props }: Styled<ComponentProps<typeof UIPaginationPrevious>>
) {
  return (
    <UIPaginationPrevious aria-label="Previous page" {...props} className={cn(stepClass, className)}>
      {children ?? <Icon icon={ArrowLeft01Icon} className="rtl:rotate-180" />}
    </UIPaginationPrevious>
  )
}

export function PaginationNext({ className, children, ...props }: Styled<ComponentProps<typeof UIPaginationNext>>) {
  return (
    <UIPaginationNext aria-label="Next page" {...props} className={cn(stepClass, className)}>
      {children ?? <Icon icon={ArrowRight01Icon} className="rtl:rotate-180" />}
    </UIPaginationNext>
  )
}

export function PaginationFirst({ className, children, ...props }: Styled<ComponentProps<typeof UIPaginationFirst>>) {
  return (
    <UIPaginationFirst aria-label="First page" {...props} className={cn(stepClass, className)}>
      {children ?? <Icon icon={ArrowLeftDoubleIcon} className="rtl:rotate-180" />}
    </UIPaginationFirst>
  )
}

export function PaginationLast({ className, children, ...props }: Styled<ComponentProps<typeof UIPaginationLast>>) {
  return (
    <UIPaginationLast aria-label="Last page" {...props} className={cn(stepClass, className)}>
      {children ?? <Icon icon={ArrowRightDoubleIcon} className="rtl:rotate-180" />}
    </UIPaginationLast>
  )
}

export function PaginationEllipsis(
  { className, children, ...props }: Styled<ComponentProps<typeof UIPaginationEllipsis>>
) {
  return (
    <UIPaginationEllipsis
      {...props}
      className={cn("inline-grid h-[34px] w-[26px] place-items-center text-fg-4", className)}
    >
      {children ?? <Icon icon={MoreHorizontalIcon} size={14} />}
    </UIPaginationEllipsis>
  )
}
