import { Cancel01Icon, CloudUploadIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  FileInput as UIFileInput,
  FileInputDropzone as UIFileInputDropzone,
  FileInputItem as UIFileInputItem,
  FileInputItemRemove as UIFileInputItemRemove,
  FileInputList as UIFileInputList,
  FileInputTrigger as UIFileInputTrigger
} from "@ui-sdk/react/file-input"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export { formatFileSize } from "@ui-sdk/react/file-input"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

/** Holds the chosen, dropped or pasted files, on ui-sdk's FileInput; `accept`, `maxSize`, `multiple` go here. */
export function FileInput({ className, ...props }: Styled<ComponentProps<typeof UIFileInput>>) {
  return <UIFileInput {...props} className={cn("grid w-full max-w-104 gap-2.5", className)} />
}

/** Where files drop: a dashed ink well that lights blue while files hover, red when they'd be rejected. */
export function FileInputDropzone(
  { className, children, ...props }: Styled<ComponentProps<typeof UIFileInputDropzone>>
) {
  return (
    <UIFileInputDropzone
      {...props}
      className={cn(
        "relative grid justify-items-center gap-1 rounded-2xl px-6 py-7 text-center font-sans text-[13px] leading-[1.45] text-fg-3",
        "bg-ink-1",
        "transition-[background-color,box-shadow,scale,outline-color] duration-(--duration-base) ease-spring",
        "outline-1 -outline-offset-1 outline-line-3 outline-dashed hover:outline-fg-4",
        "has-focus-visible:shadow-[0_0_0_3px_rgb(202_236_255/0.1)]",
        "data-dragging:scale-[1.015] data-dragging:outline-transparent",
        "data-dragging:bg-ink-2",
        "data-dragging:text-fg-2 data-dragging:shadow-[inset_0_0_0_1px_var(--fg-3)]",
        "data-drag-reject:text-deny data-drag-reject:shadow-[inset_0_0_0_1px_rgb(255_97_102/0.55)]",
        "data-drag-reject:bg-[#1a0d0e]",
        "data-disabled:opacity-45 [&>svg]:mb-1.5 [&>svg]:size-5 [&>svg]:text-fg-2",
        className
      )}
    >
      {children ?? <HugeiconsIcon icon={CloudUploadIcon} aria-hidden="true" />}
    </UIFileInputDropzone>
  )
}

export function FileInputTrigger({ className, ...props }: Styled<ComponentProps<typeof UIFileInputTrigger>>) {
  return (
    <UIFileInputTrigger
      {...props}
      className={cn(
        "control relative mt-2 h-8 cursor-pointer rounded-xl px-3 font-sans text-[13px] leading-none font-medium text-fg-2",
        "transition-[background-color,color,scale] duration-(--duration-fast) ease-press hover:bg-control-hover hover:text-fg-1 active:scale-97",
        "focus-visible:focus-ring data-disabled:cursor-not-allowed data-disabled:opacity-40",
        className
      )}
    />
  )
}

/** The chosen files; renders its `FileInputItem` once per file. Arrow keys move, Delete removes. */
export function FileInputList({ className, ...props }: Styled<ComponentProps<typeof UIFileInputList>>) {
  return (
    <UIFileInputList
      {...props}
      className={cn(
        "overflow-hidden rounded-[14px] bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-2)] empty:hidden",
        className
      )}
    />
  )
}

export function FileInputItem({ className, ...props }: Styled<ComponentProps<typeof UIFileInputItem>>) {
  return (
    <UIFileInputItem
      {...props}
      className={cn(
        "flex min-h-12 items-center gap-2.5 pr-2 pl-3 font-sans text-[13.5px] leading-[1.3] text-fg-1",
        "animate-in fade-in-0 slide-in-from-top-1 duration-(--duration-base) ease-glide",
        "not-first:border-t not-first:border-line-1 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-fg-3",
        "focus-visible:bg-ink-2 focus-visible:shadow-[inset_2px_0_0_var(--fg-1)] focus-visible:outline-none",
        className
      )}
    />
  )
}

export function FileInputItemRemove(
  { className, children, ...props }: Styled<ComponentProps<typeof UIFileInputItemRemove>>
) {
  return (
    <UIFileInputItemRemove
      {...props}
      className={cn(
        "ms-auto inline-grid size-7 shrink-0 cursor-pointer place-items-center rounded-lg text-fg-3 [&_svg]:size-3.5",
        "transition-colors duration-(--duration-fast) hover:bg-ink-3 hover:text-fg-1",
        className
      )}
    >
      {children ?? <HugeiconsIcon icon={Cancel01Icon} aria-hidden="true" />}
    </UIFileInputItemRemove>
  )
}
