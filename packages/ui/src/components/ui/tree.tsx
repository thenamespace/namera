import { ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Tree as UITree,
  TreeGroup as UITreeGroup,
  TreeItem as UITreeItem,
  TreeItemCheckbox as UITreeItemCheckbox,
  TreeItemIndicator as UITreeItemIndicator,
  TreeItemLabel as UITreeItemLabel,
  type TreeMode,
  type TreeProps as UITreeProps
} from "@ui-sdk/react/tree"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"

type ClassName = { readonly className?: string }

export type TreeProps<Mode extends TreeMode = "single"> = Omit<UITreeProps<Mode>, "className"> & ClassName

/**
 * A hierarchy with expandable branches on ui-sdk's Tree: contracts and their functions, folders and files. Arrow keys
 * move and expand, Space checks with `checkable`.
 */
export function Tree<Mode extends TreeMode = "single">({ className, ...props }: TreeProps<Mode>) {
  return <UITree<Mode> {...props} className={cn("grid gap-px text-fg-2", className)} />
}

export function TreeItem({ className, ...props }: Omit<ComponentProps<typeof UITreeItem>, "className"> & ClassName) {
  return <UITreeItem className={cn("group/tree-item grid gap-px outline-none", className)} {...props} />
}

export function TreeItemLabel(
  { className, ...props }: Omit<ComponentProps<typeof UITreeItemLabel>, "className"> & ClassName
) {
  return (
    <UITreeItemLabel
      className={cn(
        "flex h-[34px] cursor-pointer items-center gap-2 rounded-[9px] font-sans text-[13.5px] leading-none tracking-[-0.005em] text-fg-2 select-none",
        "ps-[calc(8px+(var(--tree-level,1)-1)*20px)] pe-2 not-data-branch:ps-[calc(30px+(var(--tree-level,1)-1)*20px)]",
        "max-sm:ps-[calc(8px+(var(--tree-level,1)-1)*14px)] max-sm:not-data-branch:ps-[calc(30px+(var(--tree-level,1)-1)*14px)]",
        "transition-[background,color] duration-(--duration-fast)",
        "hover:not-data-disabled:bg-ink-2 hover:not-data-disabled:text-fg-1",
        "data-selected:bg-ink-3 data-selected:text-fg-1",
        "data-current:bg-ink-3 data-current:text-fg-1",
        "data-disabled:cursor-not-allowed data-disabled:opacity-40",
        "group-focus-visible/tree-item:shadow-[inset_0_0_0_1px_var(--line-3)]",
        "[&>svg]:size-[15px] [&>svg]:shrink-0 [&>svg]:text-fg-3",
        className
      )}
      {...props}
    />
  )
}

/** The chevron that turns as the branch opens. Shows the bar loader while children load. */
export function TreeItemIndicator(
  { className, children, ...props }:
    & Omit<ComponentProps<typeof UITreeItemIndicator>, "className" | "children">
    & ClassName
    & { readonly children?: ReactNode }
) {
  return (
    <UITreeItemIndicator
      className={cn(
        "grid size-3.5 shrink-0 place-items-center text-fg-4 [&_svg]:size-3.5",
        "transition-[rotate,color] duration-(--duration-base) ease-spring",
        "data-expanded:rotate-90 data-loading:rotate-0 data-failed:rotate-0 data-failed:text-deny",
        "group-hover/tree-item:text-fg-2",
        className
      )}
      {...props}
    >
      {children ?? <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={2} aria-hidden="true" />}
    </UITreeItemIndicator>
  )
}

/** The item's tri-state checkbox, with `checkable` on the tree. */
export function TreeItemCheckbox(
  { className, ...props }: Omit<ComponentProps<typeof UITreeItemCheckbox>, "className" | "children"> & ClassName
) {
  return (
    <UITreeItemCheckbox
      className={cn(
        "group/check relative grid size-4 shrink-0 cursor-pointer place-items-center rounded-[5px]",
        "bg-ink-2 shadow-[inset_0_0_0_1px_var(--line-3)] transition-[background,box-shadow] duration-(--duration-fast)",
        "data-checked:bg-white",
        "data-indeterminate:bg-white",
        "data-checked:shadow-none data-indeterminate:shadow-none",
        className
      )}
      {...props}
    >
      <HugeiconsIcon
        icon={Tick02Icon}
        size={12}
        strokeWidth={2.4}
        aria-hidden="true"
        className="scale-40 text-[#0b0b0c] opacity-0 transition-[scale,opacity] duration-(--duration-base) ease-spring group-data-checked/check:scale-100 group-data-checked/check:opacity-100"
      />
      <span
        aria-hidden="true"
        className="absolute h-[1.75px] w-2 scale-40 rounded-full bg-[#0b0b0c] opacity-0 transition-[scale,opacity] duration-(--duration-base) ease-spring group-data-indeterminate/check:scale-100 group-data-indeterminate/check:opacity-100"
      />
    </UITreeItemCheckbox>
  )
}

/** The children of a branch, with a guide line; height animates open and closed. */
export function TreeGroup({ className, ...props }: Omit<ComponentProps<typeof UITreeGroup>, "className"> & ClassName) {
  return (
    <UITreeGroup
      className={cn(
        "relative grid h-(--tree-group-height) gap-px overflow-hidden",
        "transition-[height,opacity] duration-(--duration-slow) ease-swift",
        "data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0",
        "before:pointer-events-none before:absolute before:top-0.5 before:bottom-1.5 before:w-[1px] before:bg-line-2",
        "before:left-[calc(15px+(var(--tree-level,1)-1)*20px)] max-sm:before:left-[calc(15px+(var(--tree-level,1)-1)*14px)]",
        className
      )}
      {...props}
    />
  )
}

/** Trailing detail on a row, such as a contract address or a limit. */
export function TreeItemMeta({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="tree-meta"
      className={cn("ms-auto inline-flex items-center gap-2 font-mono text-xs leading-none text-fg-4", className)}
      {...props}
    />
  )
}
