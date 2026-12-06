import { Rating as UIRating, RatingItem as UIRatingItem } from "@ui-sdk/react/rating"
import type { ComponentProps, CSSProperties } from "react"
import { cn } from "../../lib/cn.ts"

type Styled<P> = Omit<P, "className"> & { readonly className?: string | undefined }

// Set inline: Tailwind can't carry this data URL through an arbitrary value intact.
const starMask = {
  maskImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z' stroke='black' stroke-width='1.2' stroke-linejoin='round'/%3E%3C/svg%3E\")",
  maskSize: "contain",
  maskRepeat: "no-repeat",
  maskPosition: "center"
} satisfies CSSProperties

export interface RatingProps extends Styled<ComponentProps<typeof UIRating>> {
  readonly size?: "sm" | "md"
}

/** A star score on ui-sdk's Rating: lit stars that glow and pop when chosen. Name it with `aria-label` or a Field. */
export function Rating({ className, size = "md", children, ...props }: RatingProps) {
  return (
    <UIRating
      {...props}
      data-size={size}
      className={cn("group/rating inline-flex gap-1 data-disabled:opacity-35", className)}
    >
      {children ?? <RatingItem />}
    </UIRating>
  )
}

/** One star, filled to `--rating-fill`. The rating repeats it once per star. */
export function RatingItem({ className, ...props }: Styled<ComponentProps<typeof UIRatingItem>>) {
  return (
    <UIRatingItem
      {...props}
      className={cn(
        "relative size-[22px] [--star:#fff] group-data-[size=sm]/rating:size-3.5",
        "transition-[scale,filter] duration-(--duration-base) ease-spring",
        "data-filled:drop-shadow-[0_0_6px_rgb(255_255_255/0.3)]",
        "data-highlighted:[--star:var(--fg-2)] data-highlighted:drop-shadow-none",
        "data-checked:animate-in data-checked:zoom-in-75 data-checked:duration-[360ms]",
        "group-not-data-disabled/rating:group-not-data-readonly/rating:hover:scale-112",
        "group-data-readonly/rating:[--star:var(--fg-2)] group-data-readonly/rating:drop-shadow-none",
        "has-focus-visible:rounded-md has-focus-visible:shadow-[0_0_0_2px_rgb(74_163_255/0.55)]",
        "[&_input]:outline-none",
        className
      )}
    >
      <span
        aria-hidden="true"
        style={starMask}
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--star)_calc(var(--rating-fill,0)*100%),var(--ink-5)_0)]"
      />
    </UIRatingItem>
  )
}
