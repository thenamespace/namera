import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import {
  Accordion as UIAccordion,
  AccordionHeader as UIAccordionHeader,
  AccordionItem as UIAccordionItem,
  AccordionPanel as UIAccordionPanel,
  AccordionTrigger as UIAccordionTrigger
} from "@ui-sdk/react/accordion"
import type { ComponentProps, ReactNode } from "react"
import { Icon } from "../../icons/icon.tsx"
import { cn } from "../../lib/cn.ts"

export { createAccordionController } from "@ui-sdk/react/accordion"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }
type Slotted<T> = Omit<T, "className" | "children"> & { readonly className?: string; readonly children?: ReactNode }

/** Panels open by animating their height on `ease-swift`, fading in from a slight blur. */
export const disclosurePanelClass = [
  "overflow-hidden font-body text-sm leading-[1.6] text-fg-2",
  "[transition:height_var(--duration-slow)_var(--ease-swift),opacity_var(--duration-base)_var(--ease-glide),filter_var(--duration-base)_var(--ease-glide)]",
  "data-starting-style:h-0! data-starting-style:opacity-0 data-starting-style:blur-[2px]",
  "data-ending-style:h-0! data-ending-style:opacity-0 data-ending-style:blur-[2px]",
  "data-ending-style:[transition-duration:var(--duration-base),var(--duration-fast),var(--duration-fast)]"
].join(" ")

export interface AccordionProps extends Styled<ComponentProps<typeof UIAccordion>> {
  /** `list`: hairline rows. `card`: each item is a lit glass card. */
  readonly variant?: "list" | "card"
}

export function Accordion({ className, variant = "list", ...props }: AccordionProps) {
  return (
    <UIAccordion
      data-variant={variant}
      {...props}
      className={cn(
        "group/accordion grid border-t-[0.75px] border-line-1 data-[variant=card]:gap-2 data-[variant=card]:border-t-0",
        className
      )}
    />
  )
}

export function AccordionItem({ className, ...props }: Styled<ComponentProps<typeof UIAccordionItem>>) {
  return (
    <UIAccordionItem
      {...props}
      className={cn(
        "border-b-[0.75px] border-line-1",
        "group-data-[variant=card]/accordion:rounded-2xl group-data-[variant=card]/accordion:border-b-0 group-data-[variant=card]/accordion:bg-white/[0.018]",
        "group-data-[variant=card]/accordion:shadow-[inset_0_0_0_0.75px_var(--line-1)] group-data-[variant=card]/accordion:transition-[background,box-shadow]",
        "group-data-[variant=card]/accordion:duration-(--duration-base) group-data-[variant=card]/accordion:ease-glide",
        "group-data-[variant=card]/accordion:hover:not-data-disabled:shadow-[inset_0_0_0_0.75px_var(--line-2)]",
        "group-data-[variant=card]/accordion:data-open:bg-[radial-gradient(60%_120%_at_0%_0%,rgb(255_255_255/0.04),transparent_70%),rgb(255_255_255/0.025)]",
        "group-data-[variant=card]/accordion:data-open:shadow-[inset_0_0_0_0.75px_var(--line-2),var(--shadow-sheen),0_0_4rem_0.5rem_rgb(255_255_255/0.03)]",
        className
      )}
    />
  )
}

/** The heading and its trigger, with a chevron that turns. Set the heading level with `render`. */
export function AccordionTrigger(
  { className, children, ...props }: Slotted<ComponentProps<typeof UIAccordionTrigger>>
) {
  return (
    <UIAccordionHeader className="m-0 flex">
      <UIAccordionTrigger
        {...props}
        className={cn(
          "group/trigger flex min-h-[58px] flex-1 cursor-pointer items-center justify-between gap-3.5 rounded-[10px] border-0 bg-transparent px-1 text-start",
          "font-sans text-[15.5px] leading-[1.35] tracking-[-0.015em] text-balance text-fg-1 transition-colors duration-(--duration-fast)",
          "hover:not-data-disabled:text-white focus-visible:outline-none focus-visible:focus-ring data-disabled:cursor-not-allowed data-disabled:opacity-40",
          "group-data-[variant=card]/accordion:rounded-2xl group-data-[variant=card]/accordion:px-[18px]",
          className
        )}
      >
        {children}
        <Icon
          icon={ArrowDown01Icon}
          size={16}
          className="shrink-0 text-fg-3 transition-[rotate,color] duration-(--duration-slow) ease-spring group-hover/trigger:text-fg-1 group-data-open/trigger:rotate-180"
        />
      </UIAccordionTrigger>
    </UIAccordionHeader>
  )
}

export function AccordionPanel({ className, children, ...props }: Slotted<ComponentProps<typeof UIAccordionPanel>>) {
  return (
    <UIAccordionPanel {...props} className={cn(disclosurePanelClass, "h-(--accordion-panel-height)", className)}>
      <div className="px-1 pb-5 group-data-[variant=card]/accordion:px-[18px]">{children}</div>
    </UIAccordionPanel>
  )
}

export { AccordionPanel as AccordionContent }
