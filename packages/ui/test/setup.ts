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
document.head.append(
  Object.assign(document.createElement("style"), { textContent: "[popover] { display: block !important }" })
)

afterEach(() => {
  cleanup()
})
