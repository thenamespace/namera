import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export const cardVariants = cva(
  [
    "group/card relative isolate grid min-w-0 gap-3.5 rounded-2xl p-[22px] text-fg-2",
    "bg-ink-0 shadow-[inset_0_0_0_1px_var(--line-1)]",
    "transition-[box-shadow,transform,background] duration-(--duration-base) ease-glide"
  ],
  {
    variants: {
      variant: {
        default: "",
        /** Holds a rendered object over its text; put the object in `CardMedia`. */
        media: "min-h-[340px] content-end overflow-hidden bg-ink-1 p-0",
        /** Lifts and brightens its edge on hover; for cards that are links or buttons. */
        interactive: [
          "cursor-pointer select-none hover:-translate-y-0.5 motion-reduce:hover:translate-y-0",
          "hover:bg-ink-1 hover:shadow-[inset_0_0_0_1px_var(--line-2)]",
          "active:translate-y-0 active:scale-[0.985] active:duration-75 active:ease-press not-active:ease-spring",
          "focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--line-2),0_0_0_2px_var(--line-3)]",
          "aria-checked:bg-ink-1 aria-checked:shadow-[inset_0_0_0_1px_var(--fg-2)]",
          "data-selected:bg-ink-1 data-selected:shadow-[inset_0_0_0_1px_var(--fg-2)]",
          // A card that labels a visually hidden radio or checkbox before it (`peer`) takes its states.
          "peer-checked:bg-ink-1 peer-checked:shadow-[inset_0_0_0_1px_var(--fg-2)]",
          "peer-focus-visible:shadow-[inset_0_0_0_1px_var(--line-2),0_0_0_2px_var(--line-3)]",
          "peer-disabled:pointer-events-none peer-disabled:opacity-45",
          "aria-disabled:pointer-events-none aria-disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45"
        ],
        /** A recessed well for secondary data. */
        inset: [
          "bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-1)]"
        ],
        /** An agent is acting right now: the edge turns. Use only while it acts. */
        live: [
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

export interface CardProps extends ComponentProps<"div">, VariantProps<typeof cardVariants> {}

/**
 * A black surface with one 1px edge.
 * Variants: default, media (a rendered object over the text), interactive, inset, live.
 */
export function Card({ className, variant, children, ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      data-variant={variant ?? "default"}
      className={cn(cardVariants({ variant }), className)}
      {...props}
    >
      {children}
    </div>
  )
}

/** The rendered object of a `media` card, filling its upper part. */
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
        "group-data-[variant=media]/card:relative group-data-[variant=media]/card:px-[22px]",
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
        "min-w-0 group-data-[variant=media]/card:relative group-data-[variant=media]/card:px-[22px]",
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
        "flex items-center justify-between gap-3 border-t-[1px] border-line-1 pt-3.5 text-[12.5px] text-fg-3",
        "group-data-[variant=media]/card:relative group-data-[variant=media]/card:mx-[22px] group-data-[variant=media]/card:mb-[22px]",
        className
      )}
      {...props}
    />
  )
}
