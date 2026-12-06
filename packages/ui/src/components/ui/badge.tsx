import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"

export const badgeVariants = cva(
  [
    "inline-flex items-center gap-1.5 font-sans leading-none font-medium tracking-[-0.005em] whitespace-nowrap tabular-nums",
    "bg-(--badge-bg) text-(--badge-fg) shadow-[inset_0_0_0_0.75px_var(--badge-edge)] [&>svg]:size-3 [&>svg]:shrink-0"
  ],
  {
    variants: {
      tone: {
        muted: "[--badge-bg:rgb(255_255_255/0.05)] [--badge-edge:var(--line-2)] [--badge-fg:var(--fg-2)]",
        allow: "[--badge-bg:rgb(61_220_151/0.1)] [--badge-edge:rgb(61_220_151/0.22)] [--badge-fg:var(--allow)]",
        deny: "[--badge-bg:rgb(255_97_102/0.1)] [--badge-edge:rgb(255_97_102/0.22)] [--badge-fg:var(--deny)]",
        active: "[--badge-bg:rgb(74_163_255/0.1)] [--badge-edge:rgb(74_163_255/0.24)] [--badge-fg:var(--active)]",
        warn: "[--badge-bg:rgb(245_183_78/0.1)] [--badge-edge:rgb(245_183_78/0.22)] [--badge-fg:var(--warn)]"
      },
      variant: {
        soft: "",
        outline: "[--badge-bg:transparent]",
        solid:
          "bg-(--badge-fg) text-[#0a0a0b] shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_0_12px_-3px_var(--badge-fg)]"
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
        className: "bg-[linear-gradient(180deg,#fff,#dcdcdf)] shadow-[inset_0_1px_0_#fff]"
      }
    ],
    defaultVariants: { tone: "muted", variant: "soft", size: "md" }
  }
)

export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {
  /** A glowing status dot before the text. */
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
            "relative size-1.5 shrink-0 rounded-full bg-current shadow-[0_0_8px_currentColor]",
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
