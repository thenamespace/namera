import { describe, expect, it } from "@effect/vitest"
import { Label } from "@namera-ai/ui/components/ui/label"
import { Radio, RadioGroup } from "@namera-ai/ui/components/ui/radio"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

function Expiry({ onValueChange }: { readonly onValueChange?: (value: string | null) => void }) {
  return (
    <RadioGroup
      aria-label="Session expiry"
      defaultValue="7d"
      {...(onValueChange === undefined ? {} : { onValueChange })}
    >
      {["1d", "7d", "30d"].map((value) => (
        <Label key={value}>
          <Radio value={value} />
          {value}
        </Label>
      ))}
    </RadioGroup>
  )
}

describe("RadioGroup", () => {
  it("follows the radio group pattern", async () => {
    const { container } = render(<Expiry />)
    await checkPattern(container, "radio-group")
  })

  it("moves the choice with the arrow keys", async () => {
    const user = userEvent.setup()
    const chosen: Array<string | null> = []
    render(<Expiry onValueChange={(value) => void chosen.push(value)} />)
    screen.getByRole("radio", { name: "7d" }).focus()
    await user.keyboard("{ArrowDown}")
    expect(chosen).toEqual(["30d"])
    expect(screen.getByRole("radio", { name: "30d" }).getAttribute("aria-checked")).toBe("true")
  })
})
