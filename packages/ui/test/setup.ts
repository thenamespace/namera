import { afterEach } from "@effect/vitest"
import { cleanup } from "@testing-library/react"
import { setPlatform } from "@ui-sdk/core/testing"

// Shortcut labels render ⌘ on Apple platforms and Ctrl elsewhere; pin one so results don't depend on the machine.
setPlatform("apple")

// jsdom lacks the popover API and Web Animations. ui-sdk's testing guide uses these stubs so popups render in tests;
// native popup and animation behaviour is a browser concern.
HTMLElement.prototype.showPopover ??= function() {}
HTMLElement.prototype.hidePopover ??= function() {}
Element.prototype.getAnimations ??= () => []
Element.prototype.scrollIntoView ??= function() {}
// jsdom has no layout, so ui-sdk's tabbable check (checkVisibility, else client rects) sees every element as
// hidden and focus never leaves a dialog's content. Judge visibility by computed style alone.
const isVisible = (element: Element): boolean => {
  for (let node: Element | null = element; node !== null; node = node.parentElement) {
    if (getComputedStyle(node).display === "none" || node.hasAttribute("hidden")) return false
  }
  return getComputedStyle(element).visibility !== "hidden"
}
Element.prototype.checkVisibility ??= function(this: Element) {
  return isVisible(this)
}
document.head.append(
  Object.assign(document.createElement("style"), { textContent: "[popover] { display: block !important }" })
)

afterEach(() => {
  cleanup()
})
