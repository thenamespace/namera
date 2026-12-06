import { ArrowDown01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Select as UISelect,
  SelectClear as UISelectClear,
  SelectContent as UISelectContent,
  SelectEmpty as UISelectEmpty,
  SelectGroup as UISelectGroup,
  SelectGroupLabel as UISelectGroupLabel,
  SelectInput as UISelectInput,
  SelectItem as UISelectItem,
  SelectItemIcon as UISelectItemIcon,
  SelectItemIndicator as UISelectItemIndicator,
  SelectItemText as UISelectItemText,
  SelectLabel as UISelectLabel,
  SelectSeparator as UISelectSeparator,
  SelectTrigger as UISelectTrigger,
  SelectValue as UISelectValue,
  SelectValueIcon as UISelectValueIcon
} from "@ui-sdk/react/select"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"
import { inputBoxVariants, type InputSize } from "./input.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/**
 * The glass list every picker popup shares (select, combobox, autocomplete, date picker): scales in from its anchor
 * on a spring with a little blur, leaves fast.
 */
export const popupContentClass = cn(
  "surface-float rounded-[14px] border-0 p-1.5 text-fg-1 outline-none",
  "min-w-[max(var(--anchor-width,0px),12rem)] max-h-(--available-height) overflow-y-auto overscroll-contain",
  "origin-(--transform-origin) transition-[opacity,scale,filter] duration-(--duration-base) ease-spring",
  "data-starting-style:scale-96 data-starting-style:opacity-0 data-starting-style:blur-[3px]",
  "data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:blur-[3px]",
  "data-ending-style:duration-(--duration-fast) data-ending-style:ease-exit"
)

/** A list row in the ⌘K palette style: highlight is white 6% with a hairline. */
export const listItemClass = cn(
  "relative flex min-h-9 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 select-none",
  "font-sans text-sm leading-[1.2] tracking-[-0.005em] text-fg-2 outline-none transition-colors duration-75",
  "data-highlighted:bg-white/6 data-highlighted:text-fg-1 data-highlighted:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
  "data-selected:text-fg-1 data-disabled:cursor-not-allowed data-disabled:text-fg-4",
  "[&_svg]:size-[15px] [&_svg]:shrink-0"
)

export const listGroupLabelClass =
  "px-2.5 pt-2 pb-1.5 font-mono text-[11px] leading-none font-medium tracking-[0.08em] text-fg-3 uppercase"

export const listSeparatorClass = "-mx-1.5 my-1.5 h-[0.75px] bg-line-1"

export const listEmptyClass = "px-3 py-5 text-center font-sans text-[13px] leading-[1.4] text-fg-3 empty:hidden"

/** The check beside a chosen item: kept mounted so it springs in and out. */
export const listItemIndicatorClass = cn(
  "ms-auto inline-grid shrink-0 place-items-center text-fg-1 [&_svg]:size-3.5",
  "transition-[opacity,scale] duration-(--duration-base) ease-spring",
  "not-data-selected:scale-40 not-data-selected:opacity-0"
)

/** Small mono text at the end of a row: a chain id, an address. */
export function ListItemMeta({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="list-item-meta"
      {...props}
      className={cn(
        "ms-auto font-mono text-xs leading-none text-fg-4 tabular-nums in-data-highlighted:text-fg-3",
        "[&+[data-slot$=item-indicator]]:ms-0",
        className
      )}
    />
  )
}

/** A select, on ui-sdk's Select. Compose a SelectTrigger and SelectContent inside. */
export const Select = UISelect

export function SelectLabel({ className, ...props }: Styled<ComponentProps<typeof UISelectLabel>>) {
  return (
    <UISelectLabel
      {...props}
      className={cn(
        "flex items-center gap-1.5 font-sans text-[13px] leading-[1.2] font-medium tracking-[-0.005em] text-fg-2",
        className
      )}
    />
  )
}

export interface SelectTriggerProps extends Styled<Omit<ComponentProps<typeof UISelectTrigger>, "children">> {
  readonly size?: InputSize
  readonly children?: ReactNode
}

/** Opens the list. Draws the input box with a chevron that turns over while open. */
export function SelectTrigger({ className, size = "md", children, ...props }: SelectTriggerProps) {
  return (
    <UISelectTrigger
      {...props}
      data-size={size}
      className={cn(
        inputBoxVariants({ size, focus: null }),
        "flex min-w-52 cursor-pointer items-center gap-2 pe-2.5 text-start leading-none",
        "bg-[linear-gradient(180deg,rgb(255_255_255/0.025),transparent)]",
        "shadow-[var(--edge),inset_0_1px_0_rgb(255_255_255/0.04),0_1px_2px_rgb(0_0_0/0.4),var(--ring)]",
        "focus-visible:outline-none focus-visible:[--edge:inset_0_0_0_1px_rgb(150_200_255/0.62)] focus-visible:[--ring:0_0_0_3px_rgb(74_163_255/0.2)]",
        "data-open:[--edge:inset_0_0_0_1px_rgb(150_200_255/0.62)] data-open:[--ring:0_0_0_0_transparent]",
        "data-invalid:[--edge:inset_0_0_0_1px_rgb(255_97_102/0.62)] data-invalid:focus-visible:[--ring:0_0_0_3px_rgb(255_97_102/0.16)]",
        "data-disabled:cursor-not-allowed data-disabled:bg-ink-1 data-disabled:bg-none data-disabled:text-fg-4 data-disabled:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
        "data-readonly:cursor-default data-readonly:bg-transparent data-readonly:bg-none data-readonly:shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        "[&>svg:last-child]:size-[15px] [&>svg:last-child]:shrink-0 [&>svg:last-child]:text-fg-3",
        "[&>svg:last-child]:transition-[rotate,color] [&>svg:last-child]:duration-(--duration-base) [&>svg:last-child]:ease-spring",
        "data-open:[&>svg:last-child]:rotate-180 data-open:[&>svg:last-child]:text-fg-1",
        className
      )}
    >
      {children}
      <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden="true" />
    </UISelectTrigger>
  )
}

export function SelectValue({ className, ...props }: Styled<ComponentProps<typeof UISelectValue>>) {
  return (
    <UISelectValue
      {...props}
      className={cn("min-w-0 flex-1 truncate text-start data-placeholder:text-fg-4", className)}
    />
  )
}

/** Shows the chosen item's icon in the trigger. */
export function SelectValueIcon({ className, ...props }: Styled<ComponentProps<typeof UISelectValueIcon>>) {
  return (
    <UISelectValueIcon
      {...props}
      className={cn("inline-grid place-items-center text-fg-2 empty:hidden [&_svg]:size-[15px]", className)}
    />
  )
}

export function SelectContent({ className, sideOffset = 6, ...props }: Styled<ComponentProps<typeof UISelectContent>>) {
  return <UISelectContent {...props} sideOffset={sideOffset} className={cn(popupContentClass, className)} />
}

export interface SelectItemProps<T> extends Styled<Omit<ComponentProps<typeof UISelectItem<T>>, "children">> {
  readonly children?: ReactNode
}

/** An option. Ends with a check that springs in while it's chosen. */
export function SelectItem<T = string>({ className, children, ...props }: SelectItemProps<T>) {
  return (
    <UISelectItem<T> {...props} className={cn(listItemClass, className)}>
      {children}
      <UISelectItemIndicator keepMounted className={listItemIndicatorClass}>
        <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.4} aria-hidden="true" />
      </UISelectItemIndicator>
    </UISelectItem>
  )
}

/** An item's icon, kept out of its accessible name and typeahead. */
export function SelectItemIcon({ className, ...props }: Styled<ComponentProps<typeof UISelectItemIcon>>) {
  return (
    <UISelectItemIcon
      {...props}
      className={cn("inline-grid place-items-center text-fg-3 in-data-highlighted:text-fg-1", className)}
    />
  )
}

/** Marks the part of an item's text a search matched. */
export function SelectItemText({ className, ...props }: Styled<ComponentProps<typeof UISelectItemText>>) {
  return (
    <UISelectItemText
      {...props}
      className={cn(
        "truncate [&_mark]:bg-transparent [&_mark]:text-fg-1 [&_mark]:underline [&_mark]:decoration-white/35 [&_mark]:underline-offset-3",
        className
      )}
    />
  )
}

export function SelectGroup({ className, ...props }: Styled<ComponentProps<typeof UISelectGroup>>) {
  return <UISelectGroup {...props} className={cn("grid", className)} />
}

export function SelectGroupLabel({ className, ...props }: Styled<ComponentProps<typeof UISelectGroupLabel>>) {
  return <UISelectGroupLabel {...props} className={cn(listGroupLabelClass, className)} />
}

export function SelectSeparator({ className, ...props }: Styled<ComponentProps<typeof UISelectSeparator>>) {
  return <UISelectSeparator {...props} className={cn(listSeparatorClass, className)} />
}

/** A search field at the top of the list; it turns filtering on. */
export function SelectInput({ className, ...props }: Styled<ComponentProps<typeof UISelectInput>>) {
  return (
    <UISelectInput
      {...props}
      className={cn(
        "mb-1.5 h-9 w-full rounded-[9px] border-0 bg-white/4 px-2.5 font-sans text-sm text-fg-1 caret-active outline-none",
        "shadow-[inset_0_0_0_0.75px_var(--line-1)] placeholder:text-fg-4 focus-visible:shadow-[inset_0_0_0_1px_rgb(150_200_255/0.5)]",
        className
      )}
    />
  )
}

export function SelectEmpty({ className, ...props }: Styled<ComponentProps<typeof UISelectEmpty>>) {
  return <UISelectEmpty {...props} className={cn(listEmptyClass, className)} />
}

/** Clears the value. Renders an × unless given children; label it. */
export function SelectClear(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UISelectClear>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UISelectClear
      {...props}
      className={cn(
        "inline-grid size-6 shrink-0 cursor-pointer place-items-center rounded-[7px] text-fg-3 [&_svg]:size-[13px]",
        "transition-[color,background-color,scale] duration-(--duration-fast) ease-spring",
        "hover:bg-white/6 hover:text-fg-1 active:scale-90 focus-visible:shadow-[0_0_0_2px_var(--active)] focus-visible:outline-none",
        className
      )}
    >
      {children ?? <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
    </UISelectClear>
  )
}
