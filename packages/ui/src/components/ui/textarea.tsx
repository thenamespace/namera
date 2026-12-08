import { Textarea as UITextarea } from "@ui-sdk/react/textarea"
import type { ComponentProps } from "react"
import { cn } from "../../lib/cn.ts"
import { inputBoxVariants } from "./input.tsx"

export interface TextareaProps extends Omit<ComponentProps<typeof UITextarea>, "className"> {
  readonly className?: string | undefined
  /** Marks the textarea invalid outside a Field; inside one, the Field decides. */
  readonly invalid?: boolean
}

/** Multi-line text on ui-sdk's Textarea. Grows with its text by default, from 96px up to 260px, then scrolls. */
export function Textarea({ className, invalid, autoResize = true, ...props }: TextareaProps) {
  return (
    <UITextarea
      {...props}
      {...(invalid === true ? { "aria-invalid": true } : {})}
      autoResize={autoResize}
      className={cn(
        inputBoxVariants({ size: "md" }),
        "h-auto max-h-[260px] min-h-24 resize-none py-2.5 leading-[1.55]",
        className
      )}
    />
  )
}
