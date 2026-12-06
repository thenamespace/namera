import { ArrowDown01Icon, Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Combobox as UICombobox,
  ComboboxChip as UIComboboxChip,
  ComboboxChipRemove as UIComboboxChipRemove,
  ComboboxChips as UIComboboxChips,
  ComboboxClear as UIComboboxClear,
  ComboboxContent as UIComboboxContent,
  ComboboxEmpty as UIComboboxEmpty,
  ComboboxGroup as UIComboboxGroup,
  ComboboxGroupLabel as UIComboboxGroupLabel,
  ComboboxInput as UIComboboxInput,
  ComboboxItem as UIComboboxItem,
  ComboboxItemIcon as UIComboboxItemIcon,
  ComboboxItemIndicator as UIComboboxItemIndicator,
  ComboboxItemText as UIComboboxItemText,
  ComboboxLabel as UIComboboxLabel,
  ComboboxList as UIComboboxList,
  type ComboboxProps as UIComboboxProps,
  ComboboxSeparator as UIComboboxSeparator,
  ComboboxStatus as UIComboboxStatus,
  ComboboxTrigger as UIComboboxTrigger,
  ComboboxValue as UIComboboxValue,
  ComboboxValueIcon as UIComboboxValueIcon
} from "@ui-sdk/react/combobox"
import { type ComponentProps, createContext, type ReactNode, useContext, useMemo, useState } from "react"
import { cn } from "../../lib/cn.ts"
import { inputBoxVariants, type InputSize } from "./input.tsx"
import {
  listEmptyClass,
  listGroupLabelClass,
  listItemClass,
  listItemIndicatorClass,
  listSeparatorClass,
  popupContentClass
} from "./select.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

// The popup anchors to the whole box (icon, chips, buttons), not just the text input inside it.
const AnchorContext = createContext<{
  readonly anchor: HTMLElement | null
  readonly setAnchor: (element: HTMLElement | null) => void
}>({ anchor: null, setAnchor: () => {} })

/**
 * A text input that filters a list as you type, on ui-sdk's Combobox. `multiple` makes the value a list, shown as
 * chips with ComboboxChips and ComboboxValueChips.
 */
export function Combobox<T = string, Multiple extends boolean | undefined = false>(
  props: UIComboboxProps<T, Multiple>
) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const context = useMemo(() => ({ anchor, setAnchor }), [anchor])
  return (
    <AnchorContext value={context}>
      <UICombobox<T, Multiple> {...props} />
    </AnchorContext>
  )
}

export function ComboboxLabel({ className, ...props }: Styled<ComponentProps<typeof UIComboboxLabel>>) {
  return (
    <UIComboboxLabel
      {...props}
      className={cn(
        "flex w-fit items-center gap-1.5 font-sans text-[13px] leading-[1.2] font-medium tracking-[-0.005em] text-fg-2",
        className
      )}
    />
  )
}

export interface ComboboxControlProps extends ComponentProps<"div"> {
  readonly size?: InputSize
}

/** The input box: holds the value icon, the input or chips, and the clear and trigger buttons. */
export function ComboboxControl({ className, size = "md", ...props }: ComboboxControlProps) {
  const { setAnchor } = useContext(AnchorContext)
  return (
    <div
      ref={setAnchor}
      data-slot="combobox-control"
      data-size={size}
      {...props}
      className={cn(
        inputBoxVariants({ size, focus: "within" }),
        "flex items-center gap-2 pe-1 text-fg-3",
        "has-data-open:[--edge:inset_0_0_0_1px_rgb(150_200_255/0.62)] has-data-open:[--ring:0_0_0_0_transparent]",
        "has-data-[slot=combobox-chips]:h-auto has-data-[slot=combobox-chips]:min-h-[38px] has-data-[slot=combobox-chips]:py-[5px] has-data-[slot=combobox-chips]:ps-1.5",
        className
      )}
    />
  )
}

export function ComboboxInput({ className, ...props }: Styled<ComponentProps<typeof UIComboboxInput>>) {
  return (
    <UIComboboxInput
      {...props}
      className={cn(
        "h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-fg-1 outline-none placeholder:text-fg-4",
        "focus-visible:outline-none disabled:text-fg-4",
        "in-data-[slot=combobox-chips]:h-7 in-data-[slot=combobox-chips]:min-w-24 in-data-[slot=combobox-chips]:px-1",
        className
      )}
    />
  )
}

const boxButtonClass = cn(
  "inline-grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent p-0 text-fg-3",
  "transition-[color,background-color,scale] duration-(--duration-fast) ease-spring [&_svg]:size-[15px]",
  "hover:bg-white/6 hover:text-fg-1 active:scale-90 focus-visible:shadow-[0_0_0_2px_var(--active)] focus-visible:outline-none",
  "data-disabled:pointer-events-none"
)

/** Opens the list. Renders a chevron that turns over while open unless given children; label it. */
export function ComboboxTrigger(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UIComboboxTrigger>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UIComboboxTrigger
      {...props}
      className={cn(
        boxButtonClass,
        "[&_svg]:transition-[rotate] [&_svg]:duration-(--duration-base) [&_svg]:ease-spring data-open:text-fg-1 data-open:[&_svg]:rotate-180",
        className
      )}
    >
      {children ?? <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden="true" />}
    </UIComboboxTrigger>
  )
}

/** Clears the value and the text. Renders an × unless given children; label it. */
export function ComboboxClear(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UIComboboxClear>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UIComboboxClear {...props} className={cn(boxButtonClass, "size-6 rounded-[7px] [&_svg]:size-[13px]", className)}>
      {children ?? <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
    </UIComboboxClear>
  )
}

/** Shows the chosen item's icon in the box. */
export function ComboboxValueIcon({ className, ...props }: Styled<ComponentProps<typeof UIComboboxValueIcon>>) {
  return (
    <UIComboboxValueIcon
      {...props}
      className={cn("inline-grid place-items-center text-fg-2 empty:hidden [&_svg]:size-[15px]", className)}
    />
  )
}

export function ComboboxContent(
  { className, sideOffset = 6, anchor, ...props }: Styled<ComponentProps<typeof UIComboboxContent>>
) {
  const context = useContext(AnchorContext)
  return (
    <UIComboboxContent
      {...props}
      anchor={anchor ?? context.anchor}
      sideOffset={sideOffset}
      className={cn(popupContentClass, className)}
    />
  )
}

export function ComboboxList({ className, ...props }: Styled<ComponentProps<typeof UIComboboxList>>) {
  return <UIComboboxList {...props} className={cn("grid", className)} />
}

export interface ComboboxItemProps<T> extends Styled<Omit<ComponentProps<typeof UIComboboxItem<T>>, "children">> {
  readonly children?: ReactNode
}

/** An option. Ends with a check that springs in while it's chosen. */
export function ComboboxItem<T = string>({ className, children, ...props }: ComboboxItemProps<T>) {
  return (
    <UIComboboxItem<T> {...props} className={cn(listItemClass, className)}>
      {children}
      <UIComboboxItemIndicator keepMounted className={listItemIndicatorClass}>
        <HugeiconsIcon icon={Tick02Icon} strokeWidth={2.4} aria-hidden="true" />
      </UIComboboxItemIndicator>
    </UIComboboxItem>
  )
}

export function ComboboxItemIcon({ className, ...props }: Styled<ComponentProps<typeof UIComboboxItemIcon>>) {
  return (
    <UIComboboxItemIcon
      {...props}
      className={cn("inline-grid place-items-center text-fg-3 in-data-highlighted:text-fg-1", className)}
    />
  )
}

/** The item's label with the typed text underlined where it matched. */
export function ComboboxItemText({ className, ...props }: Styled<ComponentProps<typeof UIComboboxItemText>>) {
  return (
    <UIComboboxItemText
      {...props}
      className={cn(
        "truncate [&_mark]:bg-transparent [&_mark]:text-fg-1 [&_mark]:underline [&_mark]:decoration-white/35 [&_mark]:underline-offset-3",
        className
      )}
    />
  )
}

export function ComboboxGroup({ className, ...props }: Styled<ComponentProps<typeof UIComboboxGroup>>) {
  return <UIComboboxGroup {...props} className={cn("grid", className)} />
}

export function ComboboxGroupLabel({ className, ...props }: Styled<ComponentProps<typeof UIComboboxGroupLabel>>) {
  return <UIComboboxGroupLabel {...props} className={cn(listGroupLabelClass, className)} />
}

export function ComboboxSeparator({ className, ...props }: Styled<ComponentProps<typeof UIComboboxSeparator>>) {
  return <UIComboboxSeparator {...props} className={cn(listSeparatorClass, className)} />
}

/** Says what to do when nothing matches. */
export function ComboboxEmpty({ className, ...props }: Styled<ComponentProps<typeof UIComboboxEmpty>>) {
  return <UIComboboxEmpty {...props} className={cn(listEmptyClass, className)} />
}

/** Says how many results there are, or that they're loading; screen readers hear it. */
export function ComboboxStatus({ className, ...props }: Styled<ComponentProps<typeof UIComboboxStatus>>) {
  return (
    <UIComboboxStatus
      {...props}
      className={cn("px-2.5 pt-1.5 pb-1 font-mono text-[11px] leading-none text-fg-4 empty:hidden", className)}
    />
  )
}

/** Holds the chips and the input of a `multiple` combobox; put it inside a ComboboxControl. */
export function ComboboxChips({ className, ...props }: Styled<ComponentProps<typeof UIComboboxChips>>) {
  return <UIComboboxChips {...props} className={cn("flex min-w-0 flex-1 flex-wrap items-center gap-1", className)} />
}

export function ComboboxChip<T = string>(
  { className, ...props }: Styled<ComponentProps<typeof UIComboboxChip<T>>>
) {
  return (
    <UIComboboxChip<T>
      {...props}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-lg ps-2 pe-1 font-sans text-[13px] leading-none text-fg-1",
        "bg-linear-to-b from-ink-5 to-ink-4 shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.5)]",
        "animate-in fade-in-0 zoom-in-90 duration-(--duration-base) ease-spring",
        "outline-none focus-visible:shadow-[inset_0_0_0_1px_rgb(74_163_255/0.7),0_0_0_3px_rgb(74_163_255/0.18)]",
        "data-disabled:pe-2 data-disabled:text-fg-3",
        className
      )}
    />
  )
}

/** Removes its chip's value. Renders an × unless given children; label it. */
export function ComboboxChipRemove(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UIComboboxChipRemove>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UIComboboxChipRemove
      {...props}
      className={cn(
        "inline-grid size-[18px] cursor-pointer place-items-center rounded-[5px] text-fg-3 [&_svg]:size-[11px]",
        "transition-colors duration-(--duration-fast) hover:bg-white/10 hover:text-fg-1",
        className
      )}
    >
      {children ?? <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
    </UIComboboxChipRemove>
  )
}

/** One chip per chosen value, each with a remove button named "Remove <label>". */
export function ComboboxValueChips() {
  return (
    <UIComboboxValue>
      {(state) =>
        (state.value as ReadonlyArray<unknown>).map((value, index) => (
          <ComboboxChip key={typeof value === "string" ? value : index} value={value}>
            {state.labels[index]}
            <ComboboxChipRemove aria-label={`Remove ${state.labels[index] ?? ""}`} />
          </ComboboxChip>
        ))}
    </UIComboboxValue>
  )
}
