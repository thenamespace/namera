import {
  TriggerMenuContent as UITriggerMenuContent,
  TriggerMenuEmpty as UITriggerMenuEmpty,
  TriggerMenuGroupLabel as UITriggerMenuGroupLabel,
  TriggerMenuHint as UITriggerMenuHint,
  TriggerMenuInput as UITriggerMenuInput,
  TriggerMenuItem as UITriggerMenuItem,
  TriggerMenuItemIcon as UITriggerMenuItemIcon,
  TriggerMenuList as UITriggerMenuList,
  TriggerMenuSeparator as UITriggerMenuSeparator
} from "@ui-sdk/react/trigger-menu"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { groupLabel, listItem, popupMotion, popupSurface } from "../../lib/overlay.ts"
import { inputBoxVariants } from "./input.tsx"

export {
  createTriggerMenuController,
  textFieldAdapter,
  TriggerMenu,
  TriggerMenuGroup,
  TriggerMenuStatus
} from "@ui-sdk/react/trigger-menu"
export type { TriggerDefinition, TriggerMenuDataItem } from "@ui-sdk/react/trigger-menu"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

/**
 * The field people type in: a textarea by default, an `<input>` through `render`. Typing a trigger (`@`, `/`, `#`)
 * opens suggestions at the caret.
 */
export function TriggerMenuInput({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuInput>>) {
  return (
    <UITriggerMenuInput
      {...props}
      className={cn(
        inputBoxVariants({ size: "md" }),
        "h-auto min-h-[38px] resize-none py-[9px] leading-normal [field-sizing:content] data-[trigger=/]:font-mono",
        className
      )}
    />
  )
}

/** The suggestions, at the caret. `data-trigger` lets each trigger's list look its own. */
export function TriggerMenuContent(
  { className, sideOffset = 6, ...props }: Styled<ComponentProps<typeof UITriggerMenuContent>>
) {
  return (
    <UITriggerMenuContent
      sideOffset={sideOffset}
      {...props}
      className={cn(
        popupSurface,
        popupMotion,
        "max-h-[min(var(--available-height),280px)] min-w-[220px] overflow-y-auto overscroll-contain p-[5px]",
        "font-sans text-[13.5px] leading-none aria-busy:opacity-70",
        className
      )}
    />
  )
}

export function TriggerMenuList({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuList>>) {
  return <UITriggerMenuList {...props} className={cn("grid gap-px outline-none", className)} />
}

export function TriggerMenuItem({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuItem>>) {
  return <UITriggerMenuItem {...props} className={cn(listItem, "in-data-[trigger=/]:font-mono", className)} />
}

export function TriggerMenuItemIcon({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuItemIcon>>) {
  return <UITriggerMenuItemIcon {...props} className={cn("inline-flex shrink-0", className)} />
}

/** Shown while nothing matches, which keeps the menu open. */
export function TriggerMenuEmpty({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuEmpty>>) {
  return (
    <UITriggerMenuEmpty
      {...props}
      className={cn(
        "hidden px-2.5 py-3 text-[13px] text-fg-3 data-empty:block data-loading:block",
        className
      )}
    />
  )
}

export function TriggerMenuGroupLabel({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuGroupLabel>>) {
  return <UITriggerMenuGroupLabel {...props} className={cn(groupLabel, className)} />
}

export function TriggerMenuSeparator({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuSeparator>>) {
  return <UITriggerMenuSeparator {...props} className={cn("-mx-[5px] my-[5px] h-[0.75px] bg-line-1", className)} />
}

/** Ghost text at the caret for a command's arguments still to type, like `<amount>`. */
export function TriggerMenuHint({ className, ...props }: Styled<ComponentProps<typeof UITriggerMenuHint>>) {
  return <UITriggerMenuHint {...props} className={cn("text-fg-4", className)} />
}
