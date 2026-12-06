import { cn } from "../lib/cn.ts"
import { TextMorph, type TextMorphProps } from "./text-morph.tsx"

export interface NumberTickerProps extends Omit<TextMorphProps, "children" | "decimals" | "cursorIndex"> {
  readonly value: number
  /** Fixed fraction digits, so the width only changes when the integer part does. */
  readonly decimals?: number
}

/*
 * Formatted here rather than by torph's number mode (a numeric child plus `decimals`), which renders the raw number
 * first and morphs into the formatted one on mount. The same `toLocaleString` call, so the digits diff the same.
 */
const format = (value: number, decimals: number, locale: Intl.LocalesArgument) =>
  value.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

/**
 * A number whose changed digits roll into place, in tabular figures, formatted for `locale`
 * (`340.00` → `460.00`). Units go outside it: `<NumberTicker value={spent} decimals={2} /> USDC`.
 */
export function NumberTicker({ value, decimals = 0, locale, className, ...props }: NumberTickerProps) {
  return (
    <TextMorph locale={locale} className={cn("tabular-nums", className)} {...props}>
      {format(value, decimals, locale)}
    </TextMorph>
  )
}
