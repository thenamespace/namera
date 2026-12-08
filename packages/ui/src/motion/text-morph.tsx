import { TextMorph as TorphTextMorph, type TextMorphProps as TorphTextMorphProps } from "torph/react"
import { useReducedMotion } from "../hooks/use-reduced-motion.ts"
import { cn } from "../lib/cn.ts"

/** The spring status text morphs on: settles quickly, a hint of give. */
export const morphSpring = { stiffness: 260, damping: 28 } as const

export interface TextMorphProps extends Omit<TorphTextMorphProps, "respectReducedMotion"> {}

/**
 * Text that morphs letter by letter when it changes ("Checking 5 policies" → "Allowed"). Takes plain text only.
 * Under reduced motion, or with `disabled`, the new text replaces the old at once.
 */
export function TextMorph({ ease = morphSpring, disabled = false, className, ...props }: TextMorphProps) {
  // torph's own reduced-motion check calls matchMedia unguarded; ours tolerates environments without it.
  const reduced = useReducedMotion()
  return (
    <TorphTextMorph
      ease={ease}
      respectReducedMotion={false}
      disabled={disabled || reduced}
      className={cn("inline-block whitespace-pre", className)}
      {...props}
    />
  )
}
