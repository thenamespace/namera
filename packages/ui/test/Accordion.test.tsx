import { describe, expect, it } from "@effect/vitest"
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@namera-ai/ui/components/ui/accordion"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@namera-ai/ui/components/ui/collapsible"
import { act, render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern, settle } from "@ui-sdk/core/testing"

function Faq() {
  return (
    <Accordion>
      <AccordionItem value="revoke">
        <AccordionTrigger>Can I revoke a session?</AccordionTrigger>
        <AccordionPanel>Yes, on every chain at once.</AccordionPanel>
      </AccordionItem>
      <AccordionItem value="keys">
        <AccordionTrigger>Where do session keys live?</AccordionTrigger>
        <AccordionPanel>With the agent, never with Namera.</AccordionPanel>
      </AccordionItem>
    </Accordion>
  )
}

describe("Accordion", () => {
  it("follows the accordion pattern", async () => {
    const { container } = render(<Faq />)
    await checkPattern(container, "accordion")
  })

  it("opens an item and closes the other", async () => {
    const user = userEvent.setup()
    render(<Faq />)
    const revoke = screen.getByRole("button", { name: "Can I revoke a session?" })
    const keys = screen.getByRole("button", { name: "Where do session keys live?" })

    await user.click(revoke)
    expect(revoke.getAttribute("aria-expanded")).toBe("true")
    expect(screen.getByText("Yes, on every chain at once.")).toBeDefined()

    await user.click(keys)
    await act(() => settle())
    expect(revoke.getAttribute("aria-expanded")).toBe("false")
    expect(keys.getAttribute("aria-expanded")).toBe("true")
  })
})

describe("Collapsible", () => {
  it("follows the disclosure pattern", async () => {
    const { container } = render(
      <Collapsible>
        <CollapsibleTrigger>Show calldata</CollapsibleTrigger>
        <CollapsiblePanel>0xa9059cbb…</CollapsiblePanel>
      </Collapsible>
    )
    await checkPattern(container, "disclosure")
  })
})
