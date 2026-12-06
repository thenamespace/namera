import { describe, expect, it } from "@effect/vitest"
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@namera-ai/ui/components/ui/menu"
import { Menubar } from "@namera-ai/ui/components/ui/menubar"
import { act, render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern, settle } from "@ui-sdk/core/testing"

function SessionMenu({ onAction }: { readonly onAction: (value: string) => void }) {
  return (
    <Menu onAction={onAction}>
      <MenuTrigger>Session actions</MenuTrigger>
      <MenuContent>
        <MenuItem value="copy">Copy token</MenuItem>
        <MenuItem value="explorer">View on explorer</MenuItem>
        <MenuSeparator />
        <MenuItem value="revoke" destructive>Revoke…</MenuItem>
      </MenuContent>
    </Menu>
  )
}

// Opened from the keyboard, focus moves into the popup a frame later; `settle` waits for it.
const openWithKeyboard = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
  screen.getByRole("button", { name }).focus()
  await user.keyboard("{Enter}")
  await act(() => settle())
}

describe("Menu", () => {
  it("follows the menu pattern", async () => {
    const user = userEvent.setup()
    render(<SessionMenu onAction={() => {}} />)
    await openWithKeyboard(user, "Session actions")
    await checkPattern(screen.getByRole("menu"), "menu")
  })

  it("moves with the arrow keys and runs the chosen item", async () => {
    const user = userEvent.setup()
    const ran: Array<string> = []
    render(<SessionMenu onAction={(value) => void ran.push(value)} />)

    const trigger = screen.getByRole("button", { name: "Session actions" })
    trigger.focus()
    await user.keyboard("{ArrowDown}")
    expect(document.activeElement?.textContent).toBe("Copy token")

    await user.keyboard("{ArrowDown}{ArrowDown}")
    const revoke = screen.getByRole("menuitem", { name: "Revoke…" })
    expect(document.activeElement).toBe(revoke)
    expect(revoke.hasAttribute("data-destructive")).toBe(true)

    await user.keyboard("{Enter}")
    expect(ran).toEqual(["revoke"])
    expect(screen.queryByRole("menu")).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it("joins a menubar that follows the menubar pattern", async () => {
    render(
      <Menubar aria-label="Console">
        <Menu>
          <MenuTrigger>Session</MenuTrigger>
          <MenuContent>
            <MenuItem value="new">New session</MenuItem>
          </MenuContent>
        </Menu>
        <Menu>
          <MenuTrigger>Policy</MenuTrigger>
          <MenuContent>
            <MenuItem value="spend">Policy.spend</MenuItem>
          </MenuContent>
        </Menu>
      </Menubar>
    )
    await checkPattern(screen.getByRole("menubar"), "menubar")
  })
})
