import {
  Field as UIField,
  FieldControl as UIFieldControl,
  FieldDescription as UIFieldDescription,
  FieldError as UIFieldError,
  FieldGroup as UIFieldGroup,
  FieldLabel as UIFieldLabel,
  FieldLegend as UIFieldLegend,
  FieldSet as UIFieldSet
} from "@ui-sdk/react/field"
import type { ComponentProps, CSSProperties } from "react"
import { cn } from "../../lib/cn.ts"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/** Ties a control to its label, description and errors, on ui-sdk's Field. */
export function Field({ className, ...props }: Styled<ComponentProps<typeof UIField>>) {
  return (
    <UIField
      {...props}
      className={cn(
        "group/field grid gap-2",
        // A checkbox or switch first: control and label share a row, the description sits under the label.
        "has-[>[data-slot=checkbox]:first-child,>[data-slot=switch]:first-child]:grid-cols-[auto_1fr]",
        "has-[>[data-slot=checkbox]:first-child,>[data-slot=switch]:first-child]:gap-x-2.5",
        "has-[>[data-slot=checkbox]:first-child,>[data-slot=switch]:first-child]:gap-y-1",
        "has-[>[data-slot=checkbox]:first-child,>[data-slot=switch]:first-child]:items-center",
        "[&>[data-slot=checkbox]:first-child~:not([data-slot=field-label])]:col-start-2",
        "[&>[data-slot=switch]:first-child~:not([data-slot=field-label])]:col-start-2",
        className
      )}
    />
  )
}

export function FieldLabel({ className, ...props }: Styled<ComponentProps<typeof UIFieldLabel>>) {
  return (
    <UIFieldLabel
      {...props}
      className={cn(
        "flex w-fit items-center gap-1.5 font-sans text-[13px] leading-[1.2] font-medium tracking-[-0.005em] text-fg-2",
        "data-required:after:size-1 data-required:after:rounded-full data-required:after:bg-fg-3 data-required:after:content-['']",
        "data-invalid:text-fg-1 data-disabled:text-fg-4",
        "group-has-[>[data-slot=checkbox]:first-child,>[data-slot=switch]:first-child]/field:cursor-pointer",
        "group-has-[>[data-slot=checkbox]:first-child,>[data-slot=switch]:first-child]/field:text-sm",
        "group-has-[>[data-slot=checkbox]:first-child,>[data-slot=switch]:first-child]/field:font-normal",
        "group-has-[>[data-slot=checkbox]:first-child,>[data-slot=switch]:first-child]/field:text-fg-1",
        className
      )}
    />
  )
}

export function FieldDescription({ className, ...props }: Styled<ComponentProps<typeof UIFieldDescription>>) {
  return (
    <UIFieldDescription
      {...props}
      className={cn("font-sans text-[12.5px] leading-[1.45] text-fg-3 data-disabled:text-fg-4", className)}
    />
  )
}

// Set inline: Tailwind can't carry this data URL through an arbitrary value intact.
const errorGlyph = {
  "--field-error-glyph":
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round'%3E%3Ccircle cx='12' cy='12' r='9.5'/%3E%3Cpath d='M12 7.5v5.5M12 16.5v.01'/%3E%3C/svg%3E\")"
} as CSSProperties

/** Shows while the field is invalid, with a deny-tone alert glyph. Without children, the browser's message. */
export function FieldError({ className, style, ...props }: Styled<ComponentProps<typeof UIFieldError>>) {
  return (
    <UIFieldError
      {...props}
      style={typeof style === "function" ? style : { ...errorGlyph, ...style }}
      className={cn(
        "flex items-start gap-1.5 font-sans text-[12.5px] leading-[1.45] font-[450] text-deny",
        "animate-in fade-in-0 slide-in-from-top-1 duration-(--duration-base) ease-glide",
        "before:mt-0.5 before:size-[13px] before:shrink-0 before:bg-current before:content-['']",
        "before:[mask:var(--field-error-glyph)_center/contain_no-repeat]",
        className
      )}
    />
  )
}

/** A native control wired to the field, for a control ui-sdk doesn't ship. */
export function FieldControl({ className, ...props }: Styled<ComponentProps<typeof UIFieldControl>>) {
  return <UIFieldControl {...props} {...(className === undefined ? {} : { className })} />
}

/** A native fieldset: names and disables a group of fields. */
export function FieldSet({ className, ...props }: Styled<ComponentProps<typeof UIFieldSet>>) {
  return (
    <UIFieldSet
      {...props}
      className={cn("m-0 grid min-w-0 gap-2.5 border-0 p-0 data-disabled:opacity-60", className)}
    />
  )
}

export function FieldLegend({ className, ...props }: Styled<ComponentProps<typeof UIFieldLegend>>) {
  return (
    <UIFieldLegend
      {...props}
      className={cn("mb-1 p-0 font-sans text-sm leading-[1.3] font-medium tracking-[-0.01em] text-fg-1", className)}
    />
  )
}

/** Stacks fields; it has no role. */
export function FieldGroup({ className, ...props }: Styled<ComponentProps<typeof UIFieldGroup>>) {
  return <UIFieldGroup {...props} className={cn("grid gap-[18px]", className)} />
}
