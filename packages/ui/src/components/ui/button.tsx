import { Button as UIButton } from "@ui-sdk/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "../../lib/cn.ts"
import { Bars } from "../brand/mark.tsx"

export const buttonVariants = cva(
  [
    "relative isolate inline-grid shrink-0 place-items-center whitespace-nowrap select-none",
    "font-sans font-medium tracking-[-0.01em] cursor-pointer",
    "transition-[transform,background,box-shadow,color] duration-(--duration-fast) ease-glide",
    "active:scale-[0.97] active:duration-75 not-active:ease-spring",
    "focus-visible:outline-none focus-visible:focus-ring",
    "data-disabled:cursor-not-allowed data-disabled:opacity-40",
    "[&_svg]:size-[15px] [&_svg]:shrink-0"
  ],
  {
    variants: {
      variant: {
        /** Lit metal: the one action that matters on a view. */
        primary: "metal overflow-hidden text-[#0b0b0c] hover:shadow-glow",
        /** Resend-style glass: the default. */
        glass: "glass text-fg-1 hover:bg-[image:var(--glass-hover)]",
        outline:
          "text-fg-1 shadow-[inset_0_0_0_1px_var(--line-2)] hover:bg-white/3 hover:shadow-[inset_0_0_0_1px_var(--line-3)]",
        ghost: "text-fg-2 hover:bg-white/5 hover:text-fg-1",
        danger: [
          "text-[#ff8a8e] bg-linear-to-b from-deny/10 to-deny/5",
          "shadow-[inset_0_1px_0_rgb(255_140_144/0.12),inset_0_0_0_1px_rgb(255_97_102/0.22)]",
          "hover:text-[#ffb3b6] hover:shadow-[inset_0_0_0_1px_rgb(255_97_102/0.4),0_6px_24px_-8px_rgb(255_97_102/0.5)]"
        ],
        link: "h-auto! px-0! text-fg-1 underline-offset-4 decoration-white/35 hover:underline"
      },
      size: {
        sm: "h-8 rounded-[10px] px-[11px] text-[13px] [&_svg]:size-[14px]",
        md: "h-10 rounded-xl px-3.5 text-sm",
        lg: "h-12 rounded-2xl px-5 text-[15px]",
        icon: "size-10 rounded-xl",
        "icon-sm": "size-8 rounded-[10px]"
      }
    },
    defaultVariants: { variant: "glass", size: "md" }
  }
)

export interface ButtonProps
  extends Omit<ComponentProps<typeof UIButton>, "className" | "children">, VariantProps<typeof buttonVariants>
{
  readonly className?: string
  readonly children?: ReactNode
  /** Shortcut hint shown after the label, e.g. "⌘K". */
  readonly kbd?: ReactNode
}

const face =
  "col-start-1 row-start-1 inline-flex items-center gap-2 transition-[opacity,translate,filter] duration-(--duration-base) ease-glide"

/**
 * Namera's button, on ui-sdk's Button. Variants: primary, glass (default), outline, ghost, danger, link.
 * Returning a promise from `onClick` keeps it pending, with the bar loader, until the promise settles; ui-sdk
 * ignores presses meanwhile and announces slow actions.
 */
export function Button({ className, variant, size, kbd, children, ...props }: ButtonProps) {
  return (
    <UIButton {...props} className={cn(buttonVariants({ variant, size }), "group/button", className)}>
      <span
        className={cn(
          face,
          "group-data-pending/button:-translate-y-1.5 group-data-pending/button:opacity-0 group-data-pending/button:blur-[2px]"
        )}
      >
        {children}
        {kbd !== undefined && (
          <span className="-mr-1.5 ml-0.5 inline-grid h-5 min-w-5 place-items-center rounded-md bg-current/8 px-[5px] text-[11px] opacity-80">
            {kbd}
          </span>
        )}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          face,
          "translate-y-1.5 opacity-0 blur-[2px] group-data-pending/button:translate-y-0 group-data-pending/button:opacity-100 group-data-pending/button:blur-none"
        )}
      >
        <Bars size={size === "sm" ? 12 : 14} />
      </span>
    </UIButton>
  )
}
