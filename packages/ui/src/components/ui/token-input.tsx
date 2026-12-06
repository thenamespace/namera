import { Cancel01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  TokenInput as UITokenInput,
  TokenInputEditor as UITokenInputEditor,
  TokenInputToken as UITokenInputToken,
  TokenInputTokenRemove as UITokenInputTokenRemove
} from "@ui-sdk/react/token-input"
import {
  TriggerMenu as UITriggerMenu,
  TriggerMenuContent as UITriggerMenuContent,
  TriggerMenuEmpty as UITriggerMenuEmpty,
  TriggerMenuGroup as UITriggerMenuGroup,
  TriggerMenuGroupLabel as UITriggerMenuGroupLabel,
  TriggerMenuItem as UITriggerMenuItem,
  TriggerMenuItemIcon as UITriggerMenuItemIcon,
  TriggerMenuList as UITriggerMenuList
} from "@ui-sdk/react/trigger-menu"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"
import { inputBoxVariants } from "./input.tsx"
import { listEmptyClass, listGroupLabelClass, listItemClass, popupContentClass } from "./select.tsx"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/**
 * Text with chips inside, on ui-sdk's Token Input: each chip moves, copies and deletes as one piece. Pass
 * `renderToken` to draw each token with a TokenInputToken, and put a TokenInputMenu inside to suggest tokens.
 */
export const TokenInput = UITokenInput

/** The editable text. Shows its `placeholder` while empty. */
export function TokenInputEditor({ className, ...props }: Styled<ComponentProps<typeof UITokenInputEditor>>) {
  return (
    <UITokenInputEditor
      {...props}
      className={cn(
        inputBoxVariants({ size: "md", focus: null }),
        "h-auto min-h-21 px-3 py-2.5 leading-7 break-anywhere whitespace-pre-wrap",
        "focus-visible:outline-none focus-visible:[--edge:inset_0_0_0_1px_rgb(150_200_255/0.62)] focus-visible:[--ring:0_0_0_3px_rgb(74_163_255/0.2)]",
        "aria-invalid:[--edge:inset_0_0_0_1px_rgb(255_97_102/0.62)] data-invalid:[--edge:inset_0_0_0_1px_rgb(255_97_102/0.62)]",
        "data-empty:before:pointer-events-none data-empty:before:text-fg-4 data-empty:before:content-[attr(aria-placeholder)]",
        "data-disabled:cursor-not-allowed data-disabled:bg-ink-1 data-disabled:text-fg-4 data-disabled:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
        "data-readonly:bg-transparent data-readonly:shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        className
      )}
    />
  )
}

/** A chip, inside `renderToken`. Pending tokens shimmer; unresolved ones turn warn. */
export function TokenInputToken({ className, ...props }: Styled<ComponentProps<typeof UITokenInputToken>>) {
  return (
    <UITokenInputToken
      {...props}
      className={cn(
        "mx-px inline-flex h-6 items-center gap-1.5 rounded-[7px] px-2 align-[1px]",
        "bg-linear-to-b from-ink-5 to-ink-4 font-mono text-xs leading-none font-[450] tracking-normal text-fg-1",
        "shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.06),0_1px_2px_rgb(0_0_0/0.5)]",
        "transition-shadow duration-(--duration-fast) [&_svg]:size-3 [&_svg]:text-fg-3",
        "data-selected:shadow-[inset_0_0_0_1px_rgb(74_163_255/0.7),0_0_0_3px_rgb(74_163_255/0.18)]",
        "data-pending:animate-shimmer data-pending:bg-[linear-gradient(90deg,var(--ink-4),var(--ink-5),var(--ink-4))] data-pending:bg-size-[200%_100%] data-pending:text-fg-3",
        "data-unresolved:text-warn data-unresolved:shadow-[inset_0_0_0_0.75px_rgb(245_183_78/0.5)]",
        "data-disabled:opacity-45",
        className
      )}
    />
  )
}

/** Removes its chip on a press. Renders an × unless given children. */
export function TokenInputTokenRemove(
  { className, children, ...props }: Styled<Omit<ComponentProps<typeof UITokenInputTokenRemove>, "children">> & {
    readonly children?: ReactNode
  }
) {
  return (
    <UITokenInputTokenRemove
      {...props}
      className={cn(
        "-me-0.75 inline-grid size-4 cursor-pointer place-items-center rounded-[5px] text-fg-3 [&_svg]:size-[11px]",
        "transition-colors duration-(--duration-fast) hover:bg-white/10 hover:text-fg-1",
        className
      )}
    >
      {children ?? <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
    </UITokenInputTokenRemove>
  )
}

/** Suggests tokens when a trigger character, like `@`, is typed; on ui-sdk's Trigger Menu. */
export const TokenInputMenu = UITriggerMenu

export function TokenInputMenuContent(
  { className, sideOffset = 6, ...props }: Styled<ComponentProps<typeof UITriggerMenuContent>>
) {
  return (
    <UITriggerMenuContent {...props} sideOffset={sideOffset} className={cn(popupContentClass, "min-w-60", className)} />
  )
}

export function TokenInputMenuList({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuList>>) {
  return <UITriggerMenuList {...props} className={cn("grid", className)} />
}

export function TokenInputMenuItem<T = string>(
  { className, ...props }: Styled<ComponentProps<typeof UITriggerMenuItem<T>>>
) {
  return <UITriggerMenuItem<T> {...props} className={cn(listItemClass, className)} />
}

export function TokenInputMenuItemIcon({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuItemIcon>>) {
  return (
    <UITriggerMenuItemIcon
      {...props}
      className={cn("inline-grid place-items-center text-fg-3 in-data-highlighted:text-fg-1", className)}
    />
  )
}

export function TokenInputMenuGroup({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuGroup>>) {
  return <UITriggerMenuGroup {...props} className={cn("grid", className)} />
}

export function TokenInputMenuGroupLabel(
  { className, ...props }: Styled<ComponentProps<typeof UITriggerMenuGroupLabel>>
) {
  return <UITriggerMenuGroupLabel {...props} className={cn(listGroupLabelClass, className)} />
}

export function TokenInputMenuEmpty({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuEmpty>>) {
  return <UITriggerMenuEmpty {...props} className={cn(listEmptyClass, className)} />
}
