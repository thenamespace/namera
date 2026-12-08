import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { type ComponentProps, useEffect, useState } from "react"
import { cn } from "../lib/cn.ts"

const COPIED_MS = 1600

export interface CopyButtonProps extends Omit<ComponentProps<"button">, "children" | "value" | "onClick"> {
  /** The text to put on the clipboard. */
  readonly value: string
  /** Accessible name before copying. */
  readonly label?: string
  /** Called once the text is on the clipboard, such as to record the copy. */
  readonly onCopied?: () => void
}

const face =
  "col-start-1 row-start-1 grid transition-[opacity,scale,filter] duration-(--duration-base) ease-spring [&_svg]:size-[15px]"
const hidden = "scale-60 opacity-0 blur-[2px] duration-(--duration-fast) ease-exit"

/** Copies `value`; the copy icon morphs into a green check, and the result is announced. */
export function CopyButton({ value, label = "Copy code", className, onCopied, ...props }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")

  useEffect(() => {
    if (status === "idle") return
    const timer = setTimeout(() => setStatus("idle"), COPIED_MS)
    return () => clearTimeout(timer)
  }, [status])

  const copy = () =>
    navigator.clipboard.writeText(value).then(
      () => {
        setStatus("copied")
        onCopied?.()
      },
      () => setStatus("failed")
    )

  const copied = status === "copied"
  return (
    <>
      <button
        type="button"
        data-slot="copy-button"
        data-copied={copied ? "" : undefined}
        aria-label={copied ? "Copied" : label}
        onClick={() => void copy()}
        className={cn(
          "relative grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-fg-3",
          "transition-[color,background,scale] duration-(--duration-fast) ease-glide hover:bg-ink-3 hover:text-fg-1",
          "active:scale-90 active:duration-75 not-active:ease-spring focus-visible:outline-none focus-visible:focus-ring",
          className
        )}
        {...props}
      >
        <span aria-hidden="true" className={cn(face, copied && hidden)}>
          <HugeiconsIcon icon={Copy01Icon} strokeWidth={1.6} />
        </span>
        <span aria-hidden="true" className={cn(face, "text-allow", !copied && hidden)}>
          <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
        </span>
      </button>
      <output aria-live="polite" className="sr-only">
        {copied ? "Copied to clipboard" : status === "failed" ? "Couldn't copy" : ""}
      </output>
    </>
  )
}
