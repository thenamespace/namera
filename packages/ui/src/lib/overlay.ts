/*
 * Class recipes shared by the floating overlays: popovers, hover cards, menus, trigger menus and the navigation
 * viewport. Each one is a ui-sdk part in the top layer, so `m-0 border-0` takes the browser's popover box off.
 */

/** The glass every floating panel sits on, scaling from its anchor. */
export const popupSurface =
  "surface-float m-0 border-0 rounded-[14px] text-fg-2 outline-none origin-(--transform-origin) focus-visible:outline-none"

/** Enter: scale 0.96 + blur on `ease-spring`. Exit: the same, faster, on `ease-exit`. */
export const popupMotion = [
  "[transition:opacity_var(--duration-base)_var(--ease-glide),scale_var(--duration-base)_var(--ease-spring),filter_var(--duration-base)_var(--ease-glide)]",
  "data-starting-style:scale-96 data-starting-style:opacity-0 data-starting-style:blur-[3px]",
  "data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:blur-[3px]",
  "data-ending-style:duration-(--duration-fast) data-ending-style:ease-exit"
].join(" ")

/** The row every menu-like list shares: menu, trigger menu, breadcrumb overflow. */
export const listItem = [
  "relative flex min-h-[34px] cursor-default select-none items-center gap-2.5 rounded-[9px] px-2.5 outline-none",
  "font-sans text-[13.5px] leading-none tracking-[-0.005em] whitespace-nowrap text-fg-2 no-underline",
  "transition-[color,background-color] duration-(--duration-instant)",
  "data-highlighted:bg-white/6 data-highlighted:text-fg-1 data-highlighted:shadow-[inset_0_0_0_0.75px_var(--line-1)]",
  "data-disabled:opacity-40",
  "[&_svg]:size-[15px] [&_svg]:shrink-0 [&_svg]:text-fg-3 [&_svg]:transition-colors data-highlighted:[&_svg]:text-fg-1"
].join(" ")

/** Small caps label over a group of items. */
export const groupLabel =
  "px-2.5 pt-2.5 pb-1.5 font-mono text-[10.5px] leading-none font-medium tracking-[0.08em] text-fg-4 uppercase"

/** A key cap, for shortcut hints in tooltips and the command footer. */
export const keyCap = [
  "inline-grid h-[18px] min-w-[18px] place-items-center rounded-[5px] px-[5px] font-sans text-[10.5px] leading-none font-medium text-fg-2",
  "bg-linear-to-b from-ink-4 to-ink-3 shadow-[inset_0_0_0_0.75px_var(--line-2),0_1px_0_rgb(0_0_0/0.6),inset_0_1px_0_rgb(255_255_255/0.05)]"
].join(" ")
