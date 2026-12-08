import { describe, expect, it } from "@effect/vitest"
import { NumberTicker } from "@namera-ai/ui/motion/number-ticker"
import { TextMorph } from "@namera-ai/ui/motion/text-morph"
import { render, waitFor } from "@testing-library/react"

// Reduced motion sets `disabled` on the same path; jsdom can't express the media query without a stubbed global.
describe("TextMorph", () => {
  it("swaps to the new text without morphing when motion is off", async () => {
    const { container, rerender } = render(<TextMorph disabled>Checking 5 policies</TextMorph>)
    rerender(<TextMorph disabled>Allowed</TextMorph>)
    const morph = container.firstElementChild!
    // A morph splits the text into boxes for old and new letters; a plain swap leaves one text node.
    await waitFor(() => expect(morph.textContent).toBe("Allowed"))
    expect(morph.children.length).toBe(0)
  })

  it("formats numbers with fixed decimals from the first render", async () => {
    const { container, rerender } = render(<NumberTicker value={340} decimals={2} locale="en-US" disabled />)
    expect(container.textContent).toBe("340.00")
    rerender(<NumberTicker value={1460.5} decimals={2} locale="en-US" disabled />)
    await waitFor(() => expect(container.textContent).toBe("1,460.50"))
  })
})
