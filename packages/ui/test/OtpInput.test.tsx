import { describe, expect, it } from "@effect/vitest"
import { OTPInput, OTPInputGroup, OTPInputSeparator, OTPInputSlot } from "@namera-ai/ui/components/ui/otp-input"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"

function Code({ onCommit }: { readonly onCommit: (code: string) => void }) {
  return (
    <OTPInput aria-label="Verification code" maxLength={6} pattern="digits" onValueCommit={onCommit}>
      <OTPInputGroup>
        {[0, 1, 2].map((index) => <OTPInputSlot key={index} index={index} />)}
      </OTPInputGroup>
      <OTPInputSeparator />
      <OTPInputGroup>
        {[3, 4, 5].map((index) => <OTPInputSlot key={index} index={index} />)}
      </OTPInputGroup>
    </OTPInput>
  )
}

describe("OTPInput", () => {
  it("fills the slots as digits are typed and commits the whole code", async () => {
    const user = userEvent.setup()
    const commits: Array<string> = []
    const { container } = render(<Code onCommit={(code) => void commits.push(code)} />)
    await user.click(screen.getByLabelText("Verification code"))
    await user.keyboard("48a2")
    const slots = [...container.querySelectorAll("[data-slot=otp-input-slot]")].map((slot) => slot.textContent)
    expect(slots).toEqual(["4", "8", "2", "", "", ""])
    expect(commits).toEqual([])
    await user.keyboard("917")
    expect(commits).toEqual(["482917"])
  })

  it("takes a pasted code", async () => {
    const user = userEvent.setup()
    const commits: Array<string> = []
    render(<Code onCommit={(code) => void commits.push(code)} />)
    await user.click(screen.getByLabelText("Verification code"))
    await user.paste("731 045")
    expect(commits).toEqual(["731045"])
  })
})
