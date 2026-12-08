import { describe, expect, it } from "@effect/vitest"
import { Slider } from "@namera-ai/ui/components/ui/slider"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

describe("Slider", () => {
  it("follows the slider pattern", async () => {
    const { container } = render(
      <Slider thumbLabels={["Daily limit"]} defaultValue={250} min={0} max={1000} step={50} />
    )
    await checkPattern(container, "slider")
  })

  it("steps with the arrow keys and jumps with Page Up", async () => {
    const user = userEvent.setup()
    const values: Array<unknown> = []
    render(
      <Slider
        thumbLabels={["Daily limit"]}
        defaultValue={250}
        min={0}
        max={1000}
        step={50}
        largeStep={250}
        tip={(value) => `${value} USDC`}
        onValueChange={(value) => void values.push(value)}
      />
    )
    const thumb = screen.getByRole("slider", { name: "Daily limit" })
    thumb.focus()
    await user.keyboard("{ArrowRight}")
    await user.keyboard("{ArrowLeft}{ArrowLeft}")
    await user.keyboard("{PageUp}")
    expect(values).toEqual([300, 250, 200, 450])
    expect(screen.getByText("450 USDC")).toBeTruthy()
  })

  it("moves each thumb of a range on its own", async () => {
    const user = userEvent.setup()
    render(<Slider thumbLabels={["Minimum", "Maximum"]} defaultValue={[20, 80]} min={0} max={100} />)
    const maximum = screen.getByRole("slider", { name: "Maximum" })
    maximum.focus()
    await user.keyboard("{End}")
    expect((maximum as HTMLInputElement).value).toBe("100")
    expect((screen.getByRole("slider", { name: "Minimum" }) as HTMLInputElement).value).toBe("20")
  })
})
