import {
  Collapsible as UICollapsible,
  CollapsiblePanel as UICollapsiblePanel,
  CollapsibleTrigger as UICollapsibleTrigger
} from "@ui-sdk/react/collapsible"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { disclosurePanelClass } from "./accordion.tsx"

export { createCollapsibleController } from "@ui-sdk/react/collapsible"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

export function Collapsible({ className, ...props }: Styled<ComponentProps<typeof UICollapsible>>) {
  return <UICollapsible {...props} className={cn("group/collapsible min-w-0", className)} />
}

/** A quiet button that shows and hides the panel. An icon inside turns half a turn while open. */
export function CollapsibleTrigger({ className, ...props }: Styled<ComponentProps<typeof UICollapsibleTrigger>>) {
  return (
    <UICollapsibleTrigger
      {...props}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center gap-2 rounded-[10px] border-0 bg-transparent px-2.5",
        "font-sans text-[13px] leading-none font-medium tracking-[-0.01em] text-fg-2",
        "transition-[color,background-color,scale] duration-(--duration-fast) ease-press",
        "hover:not-data-disabled:bg-white/5 hover:not-data-disabled:text-fg-1 active:not-data-disabled:scale-97 active:duration-75",
        "data-open:text-fg-1 data-disabled:opacity-40 focus-visible:outline-none focus-visible:focus-ring",
        "[&>svg]:size-3.5 [&>svg]:text-fg-3 [&>svg]:transition-[rotate,color] [&>svg]:duration-(--duration-slow) [&>svg]:ease-spring",
        "data-open:[&>svg]:rotate-180 data-open:[&>svg]:text-fg-1",
        className
      )}
    />
  )
}

export function CollapsiblePanel({ className, ...props }: Styled<ComponentProps<typeof UICollapsiblePanel>>) {
  return (
    <UICollapsiblePanel {...props} className={cn(disclosurePanelClass, "h-(--collapsible-panel-height)", className)} />
  )
}

export { CollapsiblePanel as CollapsibleContent }
