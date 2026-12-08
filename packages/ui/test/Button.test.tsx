import { describe, expect, it } from "@effect/vitest"
import { Button } from "@namera-ai/ui/components/ui/button"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"

describe("Button", () => {
  it("runs its action on click and on Enter", async () => {
    const user = userEvent.setup()
    let presses = 0
    render(<Button onClick={() => void presses++}>Approve</Button>)
    const button = screen.getByRole("button", { name: "Approve" })
    await user.click(button)
    button.focus()
    await user.keyboard("{Enter}")
    expect(presses).toBe(2)
  })

  it("stays pending until the returned promise settles, ignoring further presses", async () => {
    const user = userEvent.setup()
    let presses = 0
    let settle = () => {}
    render(
      <Button
        onClick={() => {
          presses++
          return new Promise<void>((resolve) => {
            settle = resolve
          })
        }}
      >
        Sign
      </Button>
    )
    const button = screen.getByRole("button", { name: /Sign/ })
    await user.click(button)
    expect(button.hasAttribute("data-pending")).toBe(true)
    await user.click(button)
    expect(presses).toBe(1)
    settle()
    await screen.findByRole("button", { name: "Sign" })
    expect(button.hasAttribute("data-pending")).toBe(false)
  })

  it("does not run when disabled", async () => {
    const user = userEvent.setup()
    let presses = 0
    render(<Button disabled onClick={() => void presses++}>Revoke</Button>)
    await user.click(screen.getByRole("button", { name: "Revoke" }))
    expect(presses).toBe(0)
  })
})
