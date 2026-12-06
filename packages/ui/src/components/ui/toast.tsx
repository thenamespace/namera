import {
  Alert02Icon,
  Cancel01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  Loading03Icon
} from "@hugeicons/core-free-icons"
import {
  Toast as UIToast,
  ToastAction as UIToastAction,
  ToastClose as UIToastClose,
  ToastDescription as UIToastDescription,
  ToastRegion,
  ToastTitle as UIToastTitle
} from "@ui-sdk/react/toast"
import type { ComponentProps } from "react"
import { Icon } from "../../icons/icon.tsx"
import { cn } from "../../lib/cn.ts"

export { createToaster, toast } from "@ui-sdk/react/toast"

type Styled<T> = Omit<T, "className"> & { readonly className?: string }

/*
 * A Sonner stack built on ui-sdk's toast variables: the newest in front, older ones peeking 10px behind it and
 * scaled down; hovering or focusing the region spreads them out. Swipes follow the finger and leave the way they went.
 */
const toastClass = [
  "group/toast absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))] flex items-start gap-3 overflow-hidden rounded-2xl border-0",
  "py-3.5 ps-4 pe-[30px] font-body text-[13.5px] leading-[1.45] text-fg-2 select-none touch-none",
  "has-[[data-slot=toast-action]:not(:empty)]:pe-3.5",
  "bg-linear-to-b from-[rgb(30_30_34)] to-[rgb(19_19_22)] backdrop-blur-[24px] backdrop-saturate-150",
  "shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8),0_4px_12px_-4px_rgb(0_0_0/0.5),0_0_0_0.75px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.07)]",
  "h-(--toast-height) origin-bottom",
  "[--y:calc(var(--toast-index)*-10px)] [translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))]",
  "[scale:calc(1-var(--toast-index)*0.05)]",
  "[transition:translate_var(--duration-slow)_var(--ease-swift),scale_var(--duration-slow)_var(--ease-swift),opacity_var(--duration-slow)_var(--ease-glide),height_var(--duration-slow)_var(--ease-swift),filter_var(--duration-slow)]",
  "not-data-front:not-data-expanded:h-(--toast-front-height) not-data-front:not-data-expanded:*:opacity-0 *:transition-opacity *:duration-(--duration-base)",
  "data-expanded:[--y:calc(-1*(var(--toast-offset)+var(--toast-index)*14px))] data-expanded:[scale:1]",
  "in-data-[side=top]:top-0 in-data-[side=top]:bottom-auto in-data-[side=top]:origin-top in-data-[side=top]:[--y:calc(var(--toast-index)*10px)]",
  "in-data-[side=top]:data-expanded:[--y:calc(var(--toast-offset)+var(--toast-index)*14px)]",
  "data-starting-style:transition-none data-starting-style:data-front:opacity-0 data-starting-style:data-front:[--y:calc(100%+24px)]",
  "in-data-[side=top]:data-starting-style:data-front:[--y:calc(-100%-24px)] data-starting-style:not-data-front:opacity-0",
  "data-ending-style:opacity-0 data-ending-style:blur-[2px] data-ending-style:[scale:calc(0.96-var(--toast-index)*0.05)]",
  "data-ending-style:duration-(--duration-base) data-ending-style:ease-exit",
  "data-ending-style:data-[swipe-direction=right]:[translate:calc(100%+40px)_var(--y)] data-ending-style:data-[swipe-direction=left]:[translate:calc(-100%-40px)_var(--y)]",
  "data-ending-style:data-[swipe-direction=down]:[translate:0_calc(var(--y)+100%+40px)] data-ending-style:data-[swipe-direction=up]:[translate:0_calc(var(--y)-100%-40px)]",
  "data-swiping:cursor-grabbing data-swiping:transition-none",
  "motion-reduce:[transition-property:opacity]"
].join(" ")

export function Toast({ className, ...props }: Styled<ComponentProps<typeof UIToast>>) {
  return <UIToast {...props} className={cn(toastClass, className)} />
}

/** One glyph per type; the region's `data-type` picks which shows, and state colours it. */
export function ToastIcon() {
  const glyph = "hidden"
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 shrink-0 place-items-center text-fg-2 [&_svg]:size-[17px]",
        "group-data-[type=success]/toast:text-allow group-data-[type=success]/toast:drop-shadow-[0_0_6px_rgb(61_220_151/0.5)]",
        "group-data-[type=error]/toast:text-deny group-data-[type=error]/toast:drop-shadow-[0_0_6px_rgb(255_97_102/0.5)]",
        "group-data-[type=warning]/toast:text-warn group-data-[type=info]/toast:text-active group-data-[type=loading]/toast:text-fg-1"
      )}
    >
      <Icon
        icon={InformationCircleIcon}
        className={cn(glyph, "group-data-[type=default]/toast:block group-data-[type=info]/toast:block")}
      />
      <Icon icon={CheckmarkCircle02Icon} className={cn(glyph, "group-data-[type=success]/toast:block")} />
      <Icon icon={CancelCircleIcon} className={cn(glyph, "group-data-[type=error]/toast:block")} />
      <Icon icon={Alert02Icon} className={cn(glyph, "group-data-[type=warning]/toast:block")} />
      <Icon
        icon={Loading03Icon}
        className={cn(glyph, "animate-spin [animation-duration:0.9s] group-data-[type=loading]/toast:block")}
      />
    </span>
  )
}

export function ToastTitle({ className, ...props }: Styled<ComponentProps<typeof UIToastTitle>>) {
  return (
    <UIToastTitle
      {...props}
      className={cn("m-0 font-sans text-sm leading-[1.35] font-medium tracking-[-0.01em] text-fg-1", className)}
    />
  )
}

export function ToastDescription({ className, ...props }: Styled<ComponentProps<typeof UIToastDescription>>) {
  return (
    <UIToastDescription
      {...props}
      className={cn("m-0 text-[13px] leading-[1.45] text-fg-3 tabular-nums empty:hidden", className)}
    />
  )
}

/** The toast's action, like Undo or View: a small lit button. */
export function ToastAction({ className, ...props }: Styled<ComponentProps<typeof UIToastAction>>) {
  return (
    <UIToastAction
      {...props}
      className={cn(
        "inline-grid h-7 shrink-0 cursor-pointer place-items-center self-center rounded-lg border-0 px-2.5 empty:hidden",
        "font-sans text-[12.5px] leading-none font-medium text-[#0b0b0c] no-underline",
        "bg-linear-to-b from-white to-[#e3e3e6] shadow-[inset_0_1px_0_#fff,0_0_0_0.75px_rgb(255_255_255/0.3),0_1px_2px_rgb(0_0_0/0.5)]",
        "transition-[transform,filter] duration-(--duration-fast) ease-press hover:brightness-106",
        "active:scale-96 active:duration-75 focus-visible:outline-none focus-visible:focus-ring data-pending:opacity-70",
        className
      )}
    />
  )
}

export function ToastClose({ className, ...props }: Styled<ComponentProps<typeof UIToastClose>>) {
  return (
    <UIToastClose
      aria-label="Dismiss"
      {...props}
      className={cn(
        "absolute top-1.5 right-1.5 grid size-5 cursor-pointer place-items-center rounded-md border-0 bg-transparent p-0 text-fg-3 opacity-0",
        "transition-[opacity,color,background-color] duration-(--duration-fast) hover:bg-white/7 hover:text-fg-1",
        "group-hover/toast:opacity-100 group-focus-within/toast:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:focus-ring",
        className
      )}
    >
      <Icon icon={Cancel01Icon} size={13} />
    </UIToastClose>
  )
}

/**
 * The region toasts appear in, bottom-right by default. Mount it once near the app's root, then call `toast()`,
 * `toast.success()`, `toast.error()`, `toast.loading()` or `toast.promise()` from anywhere.
 */
export function Toaster(
  { className, side = "bottom", align = "end", children, ...props }:
    & Omit<Styled<ComponentProps<typeof ToastRegion>>, "children">
    & { readonly children?: ComponentProps<typeof ToastRegion>["children"] }
) {
  return (
    <ToastRegion
      side={side}
      align={align}
      aria-label="Notifications"
      {...props}
      className={cn(
        "fixed z-60 m-5 h-(--toast-front-height) w-[min(372px,calc(100vw-32px))] overflow-visible border-0 bg-transparent p-0",
        "transition-[height] duration-(--duration-slow) ease-swift",
        "data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*14px)]",
        "data-[side=bottom]:top-auto data-[side=bottom]:bottom-0 data-[side=top]:top-0 data-[side=top]:bottom-auto",
        "data-[align=end]:start-auto data-[align=end]:end-0 data-[align=start]:start-0 data-[align=start]:end-auto",
        "data-[align=center]:left-1/2 data-[align=center]:mx-0 data-[align=center]:-translate-x-1/2",
        "[&_[data-slot=toast-list]]:relative [&_[data-slot=toast-list]]:m-0 [&_[data-slot=toast-list]]:h-full [&_[data-slot=toast-list]]:list-none [&_[data-slot=toast-list]]:p-0",
        className
      )}
    >
      {children ?? (() => (
        <Toast>
          <ToastIcon />
          <div className="grid min-w-0 flex-1 gap-0.5 pt-px">
            <ToastTitle />
            <ToastDescription />
          </div>
          <ToastAction />
          <ToastClose />
        </Toast>
      ))}
    </ToastRegion>
  )
}
