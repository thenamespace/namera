import { type ClassValue, clsx } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The theme's own text sizes (theme.css `--text-*`). Without them tailwind-merge reads `text-label` as a colour and
// drops it when a `text-fg-*` follows.
const twMerge = extendTailwindMerge({
  extend: {
    theme: { text: ["display-xl", "display", "section", "heading", "title", "label"] }
  }
})

/**
 * Joins class names and resolves Tailwind conflicts, the last class winning.
 *
 * `cn("px-3 text-fg-2", false, "px-4")` gives `"text-fg-2 px-4"`.
 */
export const cn = (...inputs: Array<ClassValue>): string => twMerge(clsx(inputs))
