import { buttonVariants } from "@namera-ai/ui/components/ui/button"
import { cn } from "@namera-ai/ui/lib/cn"
import type { ComponentProps } from "react"

/** An external link drawn as a button; opens in a new tab. */
export function ButtonLink(
  { variant = "secondary", size = "sm", className, children, ...props }:
    & ComponentProps<"a">
    & { readonly variant?: "primary" | "secondary" | "ghost"; readonly size?: "sm" | "md" | "lg" }
) {
  return (
    <a target="_blank" rel="noreferrer" className={cn(buttonVariants({ variant, size }), className)} {...props}>
      <span className="inline-flex items-center gap-2">{children}</span>
    </a>
  )
}
