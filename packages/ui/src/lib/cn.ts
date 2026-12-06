import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Joins class names and resolves Tailwind conflicts, the last class winning.
 *
 * `cn("px-3 text-fg-2", false, "px-4")` gives `"text-fg-2 px-4"`.
 */
export const cn = (...inputs: Array<ClassValue>): string => twMerge(clsx(inputs))
