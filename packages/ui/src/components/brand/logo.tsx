import type { ComponentProps, CSSProperties } from "react"
import { cn } from "../../lib/cn.ts"
import { Mark, MARK_HEIGHT, MARK_WIDTH } from "./mark.tsx"

/** One bar of the mark (21.18 units) as a share of its height. */
export const BAR_RATIO = 21.18 / MARK_HEIGHT

/** The minimum clear space around the logo: two bars of the mark, as a share of its height. */
export const CLEAR_SPACE_RATIO = 2 * BAR_RATIO

/** Gap between mark and word, in em of the word: horizontal and stacked lockups. */
export const LOCKUP_GAP = { horizontal: 0.36, stacked: 0.32 } as const

export type Lockup = "horizontal" | "stacked" | "mark" | "wordmark"

export interface LogoProps extends Omit<ComponentProps<"span">, "children" | "title"> {
  readonly lockup?: Lockup
  /**
   * Font size of the word in px. In every lockup with a word, the mark is exactly as tall as the word's capitals
   * (`1cap`). For `mark`, the mark is this tall.
   */
  readonly size?: number
  /** Pads the logo by two bar heights of its mark on every side, the minimum clear space. */
  readonly clearSpace?: boolean
  /** Accessible name. Pass `null` when a visible label already names it (e.g. inside a labelled link). */
  readonly title?: string | null
}

// The mark sized in `cap` units follows whichever face actually renders (the licensed one, or a stand-in).
const capMark: CSSProperties = { height: "1cap", width: "auto" }

/** The Namera logo in one of its lockups. One solid colour (`currentColor`), never stretched, recoloured or lit. */
export function Logo(
  { lockup = "horizontal", size = 20, clearSpace = false, title = "Namera", className, style, ...props }: LogoProps
) {
  const withWord = lockup !== "mark"
  // Clear space is two bars of the mark: in cap heights next to a word, or in the mark's own height when it stands alone.
  const pad = clearSpace ? (withWord ? `${CLEAR_SPACE_RATIO}cap` : size * CLEAR_SPACE_RATIO) : 0
  return (
    <span
      data-slot="logo"
      data-lockup={lockup}
      role={title === null ? undefined : "img"}
      aria-label={title ?? undefined}
      aria-hidden={title === null ? true : undefined}
      className={cn(
        "inline-flex shrink-0 items-center font-sans font-medium leading-none tracking-[-0.045em] text-fg-1",
        lockup === "stacked" && "flex-col",
        className
      )}
      style={{
        fontSize: size,
        gap: lockup === "horizontal" || lockup === "stacked" ? `${LOCKUP_GAP[lockup]}em` : 0,
        padding: pad,
        ...style
      }}
      {...props}
    >
      {lockup === "mark" && <Mark size={(size * MARK_WIDTH) / MARK_HEIGHT} />}
      {(lockup === "horizontal" || lockup === "stacked") && <Mark size={size} style={capMark} />}
      {withWord && (
        // Trimmed to the cap box, so centring lines the word's capitals up with the mark.
        <span aria-hidden="true" className="[text-box:trim-both_cap_alphabetic]">
          Namera
        </span>
      )}
    </span>
  )
}
