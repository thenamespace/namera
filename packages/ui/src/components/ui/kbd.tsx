import { useShortcutHint } from "@ui-sdk/react/shortcuts"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export const kbdVariants = cva(
  [
    "inline-grid place-items-center font-sans leading-none font-medium whitespace-nowrap text-fg-2 select-none",
    "bg-ink-4"
  ],
  {
    variants: {
      size: {
        sm:
          "h-5 min-w-5 rounded-[5px] px-[5px] text-[11px] shadow-[inset_0_0_0_1px_var(--line-2),inset_0_-1px_0_rgb(0_0_0/0.4)]",
        md:
          "h-6 min-w-6 rounded-md px-1.5 text-xs shadow-[inset_0_0_0_1px_var(--line-2),inset_0_-1px_0_rgb(0_0_0/0.4)]",
        lg:
          "h-[30px] min-w-[30px] rounded-lg px-2 text-[13px] shadow-[inset_0_0_0_1px_var(--line-2),inset_0_-1.5px_0_rgb(0_0_0/0.4)]"
      },
      variant: {
        raised: "",
        /** For keys inside a button or a menu row, where a raised cap is too loud. */
        flat: "bg-current/10 shadow-none"
      }
    },
    defaultVariants: { size: "md", variant: "raised" }
  }
)

export interface KbdProps extends ComponentProps<"kbd">, VariantProps<typeof kbdVariants> {}

/** A key cap: `<Kbd>⌘</Kbd>`. For a registered shortcut use `KbdShortcut`, which formats it per platform. */
export function Kbd({ className, size, variant, ...props }: KbdProps) {
  return <kbd data-slot="kbd" {...props} className={cn(kbdVariants({ size, variant }), className)} />
}

/** Keys pressed together, e.g. ⌘ + K. */
export function KbdGroup({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="kbd-group"
      {...props}
      className={cn("inline-flex items-center gap-1 font-sans text-[11px] leading-none text-fg-4", className)}
    />
  )
}

export interface KbdShortcutProps extends Omit<KbdProps, "children"> {
  /** ui-sdk shortcut keys, like `"mod+k"`: `⌘K` on Apple platforms, `Ctrl+K` elsewhere. */
  readonly keys: string
}

/** A shortcut formatted for this platform by ui-sdk's `useShortcutHint`, in one key cap. */
export function KbdShortcut({ keys, ...props }: KbdShortcutProps) {
  const hint = useShortcutHint(keys)
  return <Kbd {...props} aria-keyshortcuts={hint.ariaKeyshortcuts}>{hint.text}</Kbd>
}
