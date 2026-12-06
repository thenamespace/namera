import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

const emptyVariants = cva(
  [
    "group/empty grid min-h-[340px] content-center justify-items-center gap-3.5 rounded-[20px] px-6 py-7 text-center",
    "shadow-[inset_0_0_0_0.75px_var(--line-2)]"
  ],
  {
    variants: {
      tone: {
        default: "bg-[radial-gradient(70%_50%_at_50%_30%,rgb(255_255_255/0.025),transparent_70%),var(--ink-1)]",
        /** Something was blocked or failed. */
        deny: "bg-[radial-gradient(70%_50%_at_50%_30%,rgb(255_97_102/0.04),transparent_70%),var(--ink-1)]",
        /** Something needs attention, like an expired session. */
        warn: "bg-[radial-gradient(70%_50%_at_50%_30%,rgb(245_183_78/0.035),transparent_70%),var(--ink-1)]"
      },
      /** `plain` drops the frame, for an empty state inside a card or table. */
      frame: { framed: "", plain: "min-h-0 bg-none shadow-none" }
    },
    defaultVariants: { tone: "default", frame: "framed" }
  }
)

export interface EmptyProps extends ComponentProps<"section">, VariantProps<typeof emptyVariants> {}

/**
 * What a view shows when it has nothing yet: a media slot, a title, a line on why, and the action that fills it.
 * Compose `EmptyMedia`, `EmptyTitle`, `EmptyDescription` and `EmptyActions`.
 */
export function Empty({ className, tone, frame, ...props }: EmptyProps) {
  return (
    <section
      data-slot="empty"
      data-tone={tone ?? "default"}
      className={cn(emptyVariants({ tone, frame }), className)}
      {...props}
    />
  )
}

const mediaVariants = cva("mb-1.5 grid shrink-0 place-items-center", {
  variants: {
    variant: {
      /** Whatever you put in it: a 3D object, an illustration. */
      default: "",
      /** A lit tile for a single icon. */
      icon: [
        "size-12 rounded-[14px] bg-linear-to-b from-ink-5 to-ink-3 text-fg-1 [&_svg]:size-[22px]",
        "shadow-[inset_0_0_0_0.75px_var(--line-3),inset_0_1px_0_rgb(255_255_255/0.08),0_8px_24px_-8px_rgb(0_0_0/0.7)]",
        "group-data-[tone=deny]/empty:text-deny group-data-[tone=warn]/empty:text-warn"
      ]
    }
  },
  defaultVariants: { variant: "default" }
})

export interface EmptyMediaProps extends ComponentProps<"div">, VariantProps<typeof mediaVariants> {}

export function EmptyMedia({ className, variant, ...props }: EmptyMediaProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="empty-media"
      className={cn(mediaVariants({ variant }), className)}
      {...props}
    />
  )
}

export function EmptyTitle({ className, children, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="empty-title"
      className={cn("m-0 font-sans text-[17px] leading-[1.3] font-medium tracking-[-0.02em] text-fg-1", className)}
      {...props}
    >
      {children}
    </h3>
  )
}

export function EmptyDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "m-0 max-w-[34ch] font-sans text-sm leading-[1.5] text-balance text-fg-3 [&_a]:text-fg-1 [&_a]:underline [&_a]:underline-offset-4",
        className
      )}
      {...props}
    />
  )
}

/** The way out: usually one primary action, maybe a secondary link. */
export function EmptyActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-actions"
      className={cn("mt-2.5 flex flex-wrap items-center justify-center gap-2.5", className)}
      {...props}
    />
  )
}
