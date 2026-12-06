import { ArrowDown01Icon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Autocomplete as UIAutocomplete,
  AutocompleteClear as UIAutocompleteClear,
  AutocompleteContent as UIAutocompleteContent,
  AutocompleteEmpty as UIAutocompleteEmpty,
  AutocompleteGroup as UIAutocompleteGroup,
  AutocompleteGroupLabel as UIAutocompleteGroupLabel,
  AutocompleteInput as UIAutocompleteInput,
  AutocompleteItem as UIAutocompleteItem,
  AutocompleteItemIcon as UIAutocompleteItemIcon,
  AutocompleteItemText as UIAutocompleteItemText,
  AutocompleteLabel as UIAutocompleteLabel,
  AutocompleteList as UIAutocompleteList,
  AutocompleteSeparator as UIAutocompleteSeparator,
  AutocompleteTrigger as UIAutocompleteTrigger
} from "@ui-sdk/react/autocomplete"
import { type ComponentProps, createContext, type ReactNode, useContext, useMemo, useState } from "react"
import { cn } from "../../lib/cn.ts"
import { inputBoxVariants, type InputSize } from "./input.tsx"
import { listEmptyClass, listGroupLabelClass, listItemClass, listSeparatorClass, popupContentClass } from "./select.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

// The popup anchors to the whole box (icon, input, buttons), not just the text input inside it.
const AnchorContext = createContext<{
  readonly anchor: HTMLElement | null
  readonly setAnchor: (element: HTMLElement | null) => void
}>({ anchor: null, setAnchor: () => {} })

/**
 * A text input that suggests values as you type, on ui-sdk's Autocomplete. Unlike a Combobox, the value is the text:
 * suggestions only fill it in.
 */
export function Autocomplete(props: ComponentProps<typeof UIAutocomplete>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const context = useMemo(() => ({ anchor, setAnchor }), [anchor])
  return (
    <AnchorContext value={context}>
      <UIAutocomplete {...props} />
    </AnchorContext>
  )
}

export function AutocompleteLabel({ className, ...props }: Styled<ComponentProps<typeof UIAutocompleteLabel>>) {
  return (
    <UIAutocompleteLabel
      {...props}
      className={cn(
        "flex w-fit items-center gap-1.5 font-sans text-[13px] leading-[1.2] font-medium tracking-[-0.005em] text-fg-2",
        className
      )}
    />
  )
}

export interface AutocompleteControlProps extends ComponentProps<"div"> {
  readonly size?: InputSize
}

/** The input box: holds an icon, the input, and the clear and trigger buttons. */
export function AutocompleteControl({ className, size = "md", ...props }: AutocompleteControlProps) {
  const { setAnchor } = useContext(AnchorContext)
  return (
    <div
      ref={setAnchor}
      data-slot="autocomplete-control"
      data-size={size}
      {...props}
      className={cn(
        inputBoxVariants({ size, focus: "within" }),
        "flex items-center gap-2 pe-1 text-fg-3 [&>svg]:size-[15px] [&>svg]:shrink-0",
        "has-data-open:[--edge:inset_0_0_0_1px_rgb(150_200_255/0.62)] has-data-open:[--ring:0_0_0_0_transparent]",
        className
      )}
    />
  )
}

export function AutocompleteInput({ className, ...props }: Styled<ComponentProps<typeof UIAutocompleteInput>>) {
  return (
    <UIAutocompleteInput
      {...props}
      className={cn(
        "h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-fg-1 outline-none placeholder:text-fg-4",
        "focus-visible:outline-none disabled:text-fg-4",
        className
      )}
    />
  )
}

const boxButtonClass = cn(
  "inline-grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent p-0 text-fg-3",
  "transition-[color,background-color,scale] duration-(--duration-fast) ease-spring [&_svg]:size-[15px]",
  "hover:bg-white/6 hover:text-fg-1 active:scale-90 focus-visible:shadow-[0_0_0_2px_var(--active)] focus-visible:outline-none"
)

/** Opens the suggestions. Renders a chevron unless given children; label it. */
export function AutocompleteTrigger(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UIAutocompleteTrigger>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UIAutocompleteTrigger
      {...props}
      className={cn(
        boxButtonClass,
        "[&_svg]:transition-[rotate] [&_svg]:duration-(--duration-base) [&_svg]:ease-spring data-open:[&_svg]:rotate-180",
        className
      )}
    >
      {children ?? <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden="true" />}
    </UIAutocompleteTrigger>
  )
}

/** Empties the input. Renders an × unless given children; label it. */
export function AutocompleteClear(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UIAutocompleteClear>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UIAutocompleteClear
      {...props}
      className={cn(boxButtonClass, "size-6 rounded-[7px] [&_svg]:size-[13px]", className)}
    >
      {children ?? <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
    </UIAutocompleteClear>
  )
}

export function AutocompleteContent(
  { className, sideOffset = 6, anchor, ...props }: Styled<ComponentProps<typeof UIAutocompleteContent>>
) {
  const context = useContext(AnchorContext)
  return (
    <UIAutocompleteContent
      {...props}
      anchor={anchor ?? context.anchor}
      sideOffset={sideOffset}
      className={cn(popupContentClass, className)}
    />
  )
}

export function AutocompleteList({ className, ...props }: Styled<ComponentProps<typeof UIAutocompleteList>>) {
  return <UIAutocompleteList {...props} className={cn("grid", className)} />
}

export function AutocompleteItem({ className, ...props }: Styled<ComponentProps<typeof UIAutocompleteItem>>) {
  return <UIAutocompleteItem {...props} className={cn(listItemClass, className)} />
}

export function AutocompleteItemIcon({ className, ...props }: Styled<ComponentProps<typeof UIAutocompleteItemIcon>>) {
  return (
    <UIAutocompleteItemIcon
      {...props}
      className={cn("inline-grid place-items-center text-fg-3 in-data-highlighted:text-fg-1", className)}
    />
  )
}

/** The suggestion's text with the typed text underlined where it matched. */
export function AutocompleteItemText({ className, ...props }: Styled<ComponentProps<typeof UIAutocompleteItemText>>) {
  return (
    <UIAutocompleteItemText
      {...props}
      className={cn(
        "min-w-0 truncate [&_mark]:bg-transparent [&_mark]:text-fg-1 [&_mark]:underline [&_mark]:decoration-white/35 [&_mark]:underline-offset-3",
        className
      )}
    />
  )
}

export function AutocompleteGroup({ className, ...props }: Styled<ComponentProps<typeof UIAutocompleteGroup>>) {
  return <UIAutocompleteGroup {...props} className={cn("grid", className)} />
}

export function AutocompleteGroupLabel(
  { className, ...props }: Styled<ComponentProps<typeof UIAutocompleteGroupLabel>>
) {
  return <UIAutocompleteGroupLabel {...props} className={cn(listGroupLabelClass, className)} />
}

export function AutocompleteSeparator({ className, ...props }: Styled<ComponentProps<typeof UIAutocompleteSeparator>>) {
  return <UIAutocompleteSeparator {...props} className={cn(listSeparatorClass, className)} />
}

/** Says what happens when nothing matches. */
export function AutocompleteEmpty({ className, ...props }: Styled<ComponentProps<typeof UIAutocompleteEmpty>>) {
  return <UIAutocompleteEmpty {...props} className={cn(listEmptyClass, className)} />
}
