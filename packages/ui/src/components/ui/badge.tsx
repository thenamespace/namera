import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export const badgeVariants = cva(
  [
    "inline-flex items-center gap-1.5 font-sans leading-none font-medium tracking-[-0.005em] whitespace-nowrap tabular-nums",
    "bg-(--badge-bg) text-(--badge-fg) shadow-[inset_0_0_0_1px_var(--badge-edge)] [&>svg]:size-3 [&>svg]:shrink-0"
  ],
  {
    variants: {
      tone: {
        muted: "[--badge-bg:var(--ink-3)] [--badge-edge:var(--line-2)] [--badge-fg:var(--fg-2)]",
        allow: "[--badge-bg:#0c2219] [--badge-edge:#16452f] [--badge-fg:var(--allow)]",
        deny: "[--badge-bg:#2a1214] [--badge-edge:#52222a] [--badge-fg:var(--deny)]",
        active: "[--badge-bg:#0d1d30] [--badge-edge:#1b3a5e] [--badge-fg:var(--active)]",
        warn: "[--badge-bg:#2a1f0c] [--badge-edge:#4f3a17] [--badge-fg:var(--warn)]"
      },
      variant: {
        soft: "",
        outline: "[--badge-bg:transparent]",
        solid: "bg-(--badge-fg) text-[#0a0a0b] shadow-none"
      },
      size: {
        sm: "h-[18px] gap-[5px] rounded-md px-1.5 text-[11px]",
        md: "h-[22px] rounded-[7px] px-2 text-xs",
        lg: "h-[26px] rounded-lg px-2.5 text-[13px]"
      }
    },
    compoundVariants: [
      { tone: "muted", variant: "outline", className: "[--badge-edge:var(--line-3)]" },
      {
        tone: "muted",
        variant: "solid",
        className: "bg-white"
      }
    ],
    defaultVariants: { tone: "muted", variant: "soft", size: "md" }
  }
)

export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {
  /** A solid status dot before the text. */
  readonly dot?: boolean
  /** The dot pulses, for something live (an agent running, a session open). */
  readonly pulse?: boolean
  /** Mono type, for addresses, hashes and chain ids. */
  readonly mono?: boolean
}

/**
 * A small status or count label. Colour only when it reports state: `allow`, `deny`, `active`, `warn`; `muted`
 * otherwise.
 */
export function Badge(
  { className, tone, variant, size, dot = false, pulse = false, mono = false, children, ...props }: BadgeProps
) {
  return (
    <span
      data-slot="badge"
      data-tone={tone ?? "muted"}
      {...props}
      className={cn(
        badgeVariants({ tone, variant, size }),
        mono && "font-mono text-[11.5px] tracking-normal",
        mono && size === "sm" && "text-[10.5px]",
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn(
            "relative size-1.5 shrink-0 rounded-full bg-current",
            (tone === undefined || tone === null || tone === "muted") && "bg-fg-3 shadow-none",
            pulse &&
              "after:absolute after:inset-0 after:animate-ping after:rounded-full after:bg-current after:content-['']"
          )}
        />
      )}
      {children}
    </span>
  )
}
