import { Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Listbox as UIListbox,
  ListboxGroup as UIListboxGroup,
  ListboxGroupLabel as UIListboxGroupLabel,
  ListboxItem as UIListboxItem,
  ListboxItemIcon as UIListboxItemIcon,
  ListboxItemIndicator as UIListboxItemIndicator,
  type ListboxItemProps as UIListboxItemProps,
  type ListboxProps as UIListboxProps,
  ListboxSeparator as UIListboxSeparator
} from "@ui-sdk/react/listbox"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }

const listboxClass = cn(
  "group/listbox flex w-full max-w-[360px] flex-col gap-px rounded-[14px] p-1 font-sans text-sm leading-none outline-none",
  "bg-white/[0.02] shadow-[inset_0_0_0_0.75px_var(--line-2),var(--shadow-sheen)]",
  "focus-visible:shadow-[inset_0_0_0_0.75px_var(--line-2),0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.55)]",
  "data-[orientation=horizontal]:w-auto data-[orientation=horizontal]:max-w-full data-[orientation=horizontal]:flex-row",
  "data-disabled:opacity-50"
)

export type ListboxProps<T = string, Multiple extends boolean | undefined = false> = UIListboxProps<T, Multiple>

/** An always-visible list to choose one option or several, on ui-sdk's Listbox. */
export function Listbox<T = string, Multiple extends boolean | undefined = false>(props: ListboxProps<T, Multiple>) {
  const { className } = props
  return (
    <UIListbox<T, Multiple>
      {...props}
      className={typeof className === "function"
        ? (state) => cn(listboxClass, className(state))
        : cn(listboxClass, className)}
    />
  )
}

const listboxItemClass = cn(
  "relative flex min-h-10 cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 py-2 tracking-[-0.01em] text-fg-2 select-none",
  "transition-[background,color,box-shadow] duration-(--duration-fast)",
  "data-highlighted:bg-white/5 data-highlighted:text-fg-1 data-selected:text-fg-1",
  "focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_1px_rgb(74_163_255/0.6)]",
  "data-disabled:cursor-not-allowed data-disabled:opacity-35",
  "group-data-[orientation=horizontal]/listbox:min-h-8 group-data-[orientation=horizontal]/listbox:justify-center",
  "group-data-[orientation=horizontal]/listbox:px-3 group-data-[orientation=horizontal]/listbox:text-[13px]",
  "group-data-[orientation=horizontal]/listbox:font-medium",
  "group-data-[orientation=horizontal]/listbox:data-selected:bg-white/8",
  "group-data-[orientation=horizontal]/listbox:data-selected:shadow-[inset_0_1px_0_rgb(255_255_255/0.09),inset_0_0_0_0.75px_var(--line-2),0_1px_2px_rgb(0_0_0/0.5)]"
)

export type ListboxItemProps<T = string> = ComponentProps<typeof UIListboxItem<T>> & UIListboxItemProps<T>

export function ListboxItem<T = string>(props: ListboxItemProps<T>) {
  const { className } = props
  return (
    <UIListboxItem<T>
      {...props}
      className={typeof className === "function"
        ? (state) => cn(listboxItemClass, className(state))
        : cn(listboxItemClass, className)}
    />
  )
}

/** A check at the item's end, shown while selected. `checkbox` draws a box that fills, for multiple lists. */
export function ListboxItemIndicator(
  { className, children, checkbox, ...props }:
    & Omit<ComponentProps<typeof UIListboxItemIndicator>, "className" | "children">
    & ClassName
    & { readonly children?: ReactNode; readonly checkbox?: boolean }
) {
  if (checkbox === true) {
    return (
      <UIListboxItemIndicator
        keepMounted
        className={cn(
          "group/check ml-auto grid size-[18px] place-items-center rounded-md shadow-[inset_0_0_0_1px_var(--line-3)]",
          "transition-[background,box-shadow] duration-(--duration-fast)",
          "data-selected:bg-linear-to-b data-selected:from-white data-selected:to-[#dcdcdf] data-selected:shadow-[inset_0_1px_0_#fff]",
          className
        )}
        {...props}
      >
        <HugeiconsIcon
          icon={Tick02Icon}
          size={12}
          strokeWidth={2.4}
          aria-hidden="true"
          className={cn(
            "scale-40 text-[#0b0b0c] opacity-0 transition-[scale,opacity] duration-(--duration-base) ease-spring",
            "group-data-selected/check:scale-100 group-data-selected/check:opacity-100"
          )}
        />
      </UIListboxItemIndicator>
    )
  }
  return (
    <UIListboxItemIndicator
      className={cn("ml-auto inline-grid place-items-center text-fg-1 [&_svg]:size-[15px]", className)}
      {...props}
    >
      {children ?? <HugeiconsIcon icon={Tick02Icon} aria-hidden="true" />}
    </UIListboxItemIndicator>
  )
}

export function ListboxItemIcon(
  { className, ...props }: Omit<ComponentProps<typeof UIListboxItemIcon>, "className"> & ClassName
) {
  return (
    <UIListboxItemIcon
      className={cn("grid shrink-0 place-items-center text-fg-3 [&_svg]:size-4", className)}
      {...props}
    />
  )
}

/** Title and a mono subline inside an item. */
export function ListboxItemText(
  { title, description, className }: { readonly title: ReactNode; readonly description?: ReactNode } & ClassName
) {
  return (
    <span className={cn("grid min-w-0 gap-1", className)}>
      <span className="truncate">{title}</span>
      {description !== undefined && (
        <small className="truncate font-mono text-xs leading-none text-fg-3">{description}</small>
      )}
    </span>
  )
}

export function ListboxGroup(
  { className, ...props }: Omit<ComponentProps<typeof UIListboxGroup>, "className"> & ClassName
) {
  return <UIListboxGroup className={cn("grid gap-px", className)} {...props} />
}

export function ListboxGroupLabel(
  { className, ...props }: Omit<ComponentProps<typeof UIListboxGroupLabel>, "className"> & ClassName
) {
  return (
    <UIListboxGroupLabel
      className={cn(
        "block px-2.5 pt-2.5 pb-1.5 font-mono text-[11px] leading-none font-medium tracking-[0.08em] text-fg-4 uppercase",
        className
      )}
      {...props}
    />
  )
}

export function ListboxSeparator(
  { className, ...props }: Omit<ComponentProps<typeof UIListboxSeparator>, "className"> & ClassName
) {
  return <UIListboxSeparator className={cn("mx-1.5 my-1 h-[0.75px] bg-line-1", className)} {...props} />
}
