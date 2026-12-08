/*
 * Class recipes shared by the floating overlays: popovers, hover cards, menus, trigger menus and the navigation
 * viewport. Each one is a ui-sdk part in the top layer, so `m-0 border-0` takes the browser's popover box off.
 */

/** The opaque panel every floating overlay sits on, scaling from its anchor. */
export const popupSurface =
  "surface-float m-0 border-0 rounded-2xl text-fg-2 outline-none origin-(--transform-origin) focus-visible:outline-none"

/** Enter: scale 0.96 + fade on `ease-spring`. Exit: the same, faster, on `ease-exit`. */
export const popupMotion = [
  "[transition:opacity_var(--duration-base)_var(--ease-glide),scale_var(--duration-base)_var(--ease-spring)]",
  "data-starting-style:scale-96 data-starting-style:opacity-0",
  "data-ending-style:scale-96 data-ending-style:opacity-0",
  "data-ending-style:duration-(--duration-fast) data-ending-style:ease-exit"
].join(" ")

/** The row every menu-like list shares: menu, trigger menu, breadcrumb overflow. */
export const listItem = [
  "relative flex min-h-[34px] cursor-default select-none items-center gap-2.5 rounded-[10px] px-2.5 outline-none",
  "font-sans text-[13.5px] leading-none tracking-[-0.005em] whitespace-nowrap text-fg-2 no-underline",
  "transition-[color,background-color] duration-(--duration-instant)",
  "data-highlighted:bg-ink-3 data-highlighted:text-fg-1",
  "data-disabled:opacity-40",
  "[&_svg]:size-[15px] [&_svg]:shrink-0 [&_svg]:text-fg-3 [&_svg]:transition-colors data-highlighted:[&_svg]:text-fg-1"
].join(" ")

/** Small caps label over a group of items. */
export const groupLabel =
  "px-2.5 pt-2.5 pb-1.5 font-mono text-[10.5px] leading-none font-medium tracking-[0.08em] text-fg-4 uppercase"

/** A key cap, for shortcut hints in tooltips and the command footer. */
export const keyCap = [
  "inline-grid h-[18px] min-w-[18px] place-items-center rounded-[5px] px-[5px] font-sans text-[10.5px] leading-none font-medium text-fg-2",
  "bg-ink-4 shadow-[inset_0_0_0_1px_var(--line-2)]"
].join(" ")
