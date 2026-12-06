import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps, CSSProperties } from "react"
import { cn } from "../../lib/cn.ts"

const halo = "0_0_4rem_0.5rem_rgb(255_255_255/0.028),0_0_1rem_0.375rem_rgb(255_255_255/0.01)"

export const cardVariants = cva(
  [
    "group/card relative isolate grid min-w-0 gap-3.5 rounded-[20px] p-[22px] text-fg-2",
    "bg-[radial-gradient(30%_36%_at_0_60%,rgb(255_255_255/0.05),rgb(255_255_255/0.02)_54%,transparent),linear-gradient(180deg,#111113,rgb(10_10_11/0.5))]",
    `shadow-[inset_0_0_0_0.75px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.05),${halo}]`,
    "transition-[box-shadow,transform,background] duration-(--duration-base) ease-glide"
  ],
  {
    variants: {
      variant: {
        default: "",
        /** A tinted light pool under a rendered object; set `tint`. Put the object in `CardMedia`. */
        glow: [
          "min-h-[340px] content-end overflow-hidden p-0",
          "before:absolute before:inset-x-[10%] before:top-[7%] before:-z-1 before:h-[55%] before:rounded-full",
          "before:bg-(--tint,#fff) before:opacity-16 before:blur-[60px]",
          "before:transition-[opacity,transform] before:duration-(--duration-slow) before:ease-glide",
          "hover:before:scale-108 hover:before:opacity-26"
        ],
        /** Lifts and lights its edge on hover; for cards that are links or buttons. */
        interactive: [
          "cursor-pointer select-none hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
          `hover:shadow-[inset_0_0_0_0.75px_var(--line-3),inset_0_1px_0_rgb(255_255_255/0.08),0_18px_40px_-18px_rgb(0_0_0/0.9),0_0_4rem_0.5rem_rgb(255_255_255/0.045)]`,
          "active:translate-y-0 active:scale-[0.985] active:duration-75 active:ease-press not-active:ease-spring",
          "focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_0.75px_var(--line-3),0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.55)]",
          "aria-checked:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.5),inset_0_1px_0_rgb(255_255_255/0.12),0_0_0_4px_rgb(255_255_255/0.04),0_0_4rem_0.5rem_rgb(255_255_255/0.05)]",
          "data-selected:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.5),inset_0_1px_0_rgb(255_255_255/0.12),0_0_0_4px_rgb(255_255_255/0.04),0_0_4rem_0.5rem_rgb(255_255_255/0.05)]",
          // A card that labels a visually hidden radio or checkbox before it (`peer`) takes its states.
          "peer-checked:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.5),inset_0_1px_0_rgb(255_255_255/0.12),0_0_0_4px_rgb(255_255_255/0.04),0_0_4rem_0.5rem_rgb(255_255_255/0.05)]",
          "peer-focus-visible:shadow-[inset_0_0_0_0.75px_var(--line-3),0_0_0_2px_var(--ink-0),0_0_0_4px_rgb(74_163_255/0.55)]",
          "peer-disabled:pointer-events-none peer-disabled:opacity-45",
          "aria-disabled:pointer-events-none aria-disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45"
        ],
        /** A recessed well for secondary data. */
        inset: [
          "bg-black/50 bg-none",
          "shadow-[inset_0.5px_-0.5px_0_0_rgb(0_0_0/0.5),inset_-1px_1px_1px_0_rgb(255_255_255/0.06),inset_0_0_0_0.75px_var(--line-1)]"
        ],
        /** An agent is acting right now: the edge turns. Use only while it acts. */
        live: [
          "before:absolute before:-inset-px before:-z-1 before:rounded-[inherit]",
          "before:bg-[radial-gradient(60%_50%_at_50%_0%,rgb(74_163_255/0.08),transparent_70%)]",
          "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:p-px",
          "after:bg-[conic-gradient(from_var(--card-angle),transparent_0_70%,rgb(74_163_255/0.9)_85%,#fff_90%,transparent_95%)]",
          "after:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]",
          "after:animate-[card-turn_3.2s_linear_infinite] motion-reduce:after:animate-none"
        ]
      }
    },
    defaultVariants: { variant: "default" }
  }
)

// The live edge turns a registered angle; React hoists and dedupes this sheet.
const liveKeyframes =
  "@property --card-angle{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes card-turn{to{--card-angle:360deg}}"

export interface CardProps extends ComponentProps<"div">, VariantProps<typeof cardVariants> {
  /** Light colour of the `glow` variant, e.g. `var(--tint-green)`. */
  readonly tint?: string
}

/**
 * A surface that holds light: `#111` with a pool on its left edge and a halo instead of a border.
 * Variants: default, glow (tinted light under a rendered object), interactive, inset, live.
 */
export function Card({ className, variant, tint, style, children, ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      data-variant={variant ?? "default"}
      className={cn(cardVariants({ variant }), className)}
      style={tint === undefined ? style : ({ "--tint": tint, ...style } as CSSProperties)}
      {...props}
    >
      {variant === "live" && (
        <style href="namera-card-live" precedence="default">
          {liveKeyframes}
        </style>
      )}
      {children}
    </div>
  )
}

/** The rendered object of a `glow` card, filling its upper part. */
export function CardMedia({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-media"
      className={cn("absolute inset-x-0 top-0 grid h-[64%] place-items-center", className)}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min grid-cols-[minmax(0,1fr)] items-start gap-1.5 has-data-[slot=card-action]:grid-cols-[minmax(0,1fr)_auto]",
        "group-data-[variant=glow]/card:relative group-data-[variant=glow]/card:px-[22px]",
        className
      )}
      {...props}
    />
  )
}

export function CardTitle({ className, children, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="card-title"
      className={cn("m-0 font-sans text-base leading-[1.3] font-medium tracking-[-0.015em] text-fg-1", className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("m-0 text-sm leading-[1.55] text-pretty text-fg-3", className)}
      {...props}
    />
  )
}

/** Sits at the header's top right: a badge, a menu, a status. */
export function CardAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  )
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "min-w-0 group-data-[variant=glow]/card:relative group-data-[variant=glow]/card:px-[22px]",
        className
      )}
      {...props}
    />
  )
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center justify-between gap-3 border-t-[0.75px] border-line-1 pt-3.5 text-[12.5px] text-fg-3",
        "group-data-[variant=glow]/card:relative group-data-[variant=glow]/card:mx-[22px] group-data-[variant=glow]/card:mb-[22px]",
        className
      )}
      {...props}
    />
  )
}
