import { describe, expect, it } from "@effect/vitest"
import { Checkbox, CheckboxGroup } from "@namera-ai/ui/components/ui/checkbox"
import { Label } from "@namera-ai/ui/components/ui/label"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

describe("Checkbox", () => {
  it("follows the checkbox pattern", async () => {
    const { container } = render(
      <Label>
        <Checkbox />
        Require a passkey
      </Label>
    )
    await checkPattern(container, "checkbox")
  })

  it("toggles with Space", async () => {
    const user = userEvent.setup()
    const changes: Array<unknown> = []
    render(
      <Label>
        <Checkbox onCheckedChange={(checked) => void changes.push(checked)} />
        Require a passkey
      </Label>
    )
    const checkbox = screen.getByRole("checkbox", { name: "Require a passkey" })
    checkbox.focus()
    await user.keyboard(" ")
    expect(checkbox.getAttribute("aria-checked")).toBe("true")
    await user.keyboard(" ")
    expect(checkbox.getAttribute("aria-checked")).toBe("false")
    expect(changes).toEqual([true, false])
  })

  it("a parent checks every chain in its group and shows mixed state", async () => {
    const user = userEvent.setup()
    render(
      <CheckboxGroup aria-label="Chains" defaultValue={["base"]} allValues={["base", "sepolia"]}>
        <Label>
          <Checkbox parent />
          All chains
        </Label>
        <Label>
          <Checkbox value="base" />
          Base
        </Label>
        <Label>
          <Checkbox value="sepolia" />
          Sepolia
        </Label>
      </CheckboxGroup>
    )
    const parent = screen.getByRole("checkbox", { name: "All chains" })
    expect(parent.getAttribute("aria-checked")).toBe("mixed")
    await user.click(parent)
    expect(screen.getByRole("checkbox", { name: "Sepolia" }).getAttribute("aria-checked")).toBe("true")
  })
})
