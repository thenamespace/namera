import { describe, expect, it } from "@effect/vitest"
import { Label } from "@namera-ai/ui/components/ui/label"
import { Switch } from "@namera-ai/ui/components/ui/switch"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

describe("Switch", () => {
  it("follows the switch pattern", async () => {
    const { container } = render(
      <Label>
        <Switch tone="deny" />
        Pause agent
      </Label>
    )
    await checkPattern(container, "switch")
  })

  it("toggles with Space", async () => {
    const user = userEvent.setup()
    render(
      <Label>
        <Switch />
        Allow swaps
      </Label>
    )
    const toggle = screen.getByRole("switch", { name: "Allow swaps" })
    toggle.focus()
    await user.keyboard(" ")
    expect(toggle.getAttribute("aria-checked")).toBe("true")
    await user.keyboard(" ")
    expect(toggle.getAttribute("aria-checked")).toBe("false")
  })

  it("ignores presses while disabled", async () => {
    const user = userEvent.setup()
    render(
      <Label>
        <Switch disabled />
        Allow swaps
      </Label>
    )
    const toggle = screen.getByRole("switch", { name: "Allow swaps" })
    await user.click(toggle)
    expect(toggle.getAttribute("aria-checked")).toBe("false")
  })
})
