import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { Mark, MARK_WIDTH } from "./mark.tsx"

/** One bar of the mark (21.18 units) as a share of its width: the clear-space unit. */
const BAR = 21.18 / MARK_WIDTH

const lockups = {
  /** Mark beside the word: the default. Mark 1.12× the word, 0.45× gap. */
  horizontal: { mark: 1.12, gap: 0.45 },
  /** Mark above the word, for square spaces. */
  stacked: { mark: 2.1, gap: 0.55 },
  mark: { mark: 1.12, gap: 0 },
  wordmark: { mark: 0, gap: 0 }
} as const

export interface LogoProps extends Omit<ComponentProps<"span">, "children" | "title"> {
  readonly lockup?: keyof typeof lockups
  /** Size of the word in px; the mark scales with it. For `mark`, the mark is 1.12× this wide. */
  readonly size?: number
  /** Pads the logo by one bar height of its mark on every side, the minimum clear space. */
  readonly clearSpace?: boolean
  /** Accessible name. Pass `null` when a visible label already names it (e.g. inside a labelled link). */
  readonly title?: string | null
}

/** The Namera logo in one of its lockups. One solid colour (`currentColor`), never stretched, recoloured or lit. */
export function Logo(
  { lockup = "horizontal", size = 20, clearSpace = false, title = "Namera", className, style, ...props }: LogoProps
) {
  const { mark, gap } = lockups[lockup]
  const markWidth = size * mark
  const pad = clearSpace ? (markWidth > 0 ? markWidth : size * 1.12) * BAR : 0
  return (
    <span
      data-slot="logo"
      role={title === null ? undefined : "img"}
      aria-label={title ?? undefined}
      aria-hidden={title === null ? true : undefined}
      className={cn(
        "inline-flex shrink-0 items-center text-fg-1",
        lockup === "stacked" && "flex-col",
        className
      )}
      style={{ gap: size * gap, padding: pad, ...style }}
      {...props}
    >
      {markWidth > 0 && <Mark size={markWidth} />}
      {lockup !== "mark" && (
        <span
          aria-hidden="true"
          className="font-sans font-medium leading-none tracking-[-0.045em]"
          style={{ fontSize: size }}
        >
          Namera
        </span>
      )}
    </span>
  )
}
