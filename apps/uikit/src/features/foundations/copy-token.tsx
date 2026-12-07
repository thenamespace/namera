import { useCopy } from "@namera-ai/ui/hooks/use-copy"
import { cn } from "@namera-ai/ui/lib/cn"

export interface CopyTokenProps {
  /** What shows, e.g. `--ink-1` or `rounded-xl`. */
  readonly label: string
  /** What lands on the clipboard; the label when left out. */
  readonly value?: string
  readonly className?: string
}

/** A token name in mono that copies itself (or `value`) on click and says so. */
export function CopyToken({ label, value = label, className }: CopyTokenProps) {
  const { copied, copy } = useCopy()
  return (
    <button
      type="button"
      onClick={() => void copy(value)}
      aria-label={`Copy ${value}`}
      className={cn(
        "-mx-1 inline-flex cursor-pointer rounded-md whitespace-nowrap px-1 py-0.5 font-mono text-[11.5px] text-fg-2",
        "transition-colors duration-(--duration-fast) ease-glide hover:bg-ink-3 hover:text-fg-1 focus-visible:focus-ring",
        className
      )}
    >
      {copied ? "Copied" : label}
    </button>
  )
}
