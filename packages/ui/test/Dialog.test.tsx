import { describe, expect, it } from "@effect/vitest"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger
} from "@namera-ai/ui/components/ui/dialog"
import { act, render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern, settle } from "@ui-sdk/core/testing"

function RenameDialog() {
  return (
    <Dialog>
      <DialogTrigger>Rename session</DialogTrigger>
      <DialogContent>
        <DialogTitle>Rename research-agent</DialogTitle>
        <DialogDescription>The name shows in Activity.</DialogDescription>
        <input aria-label="Session name" defaultValue="research-agent" />
        <DialogClose>Save</DialogClose>
      </DialogContent>
    </Dialog>
  )
}

// Opened from the keyboard, focus moves into the popup a frame later; `settle` waits for it.
const openWithKeyboard = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
  screen.getByRole("button", { name }).focus()
  await user.keyboard("{Enter}")
  await act(() => settle())
}

describe("Dialog", () => {
  it("follows the modal dialog pattern", async () => {
    const user = userEvent.setup()
    render(<RenameDialog />)
    await openWithKeyboard(user, "Rename session")
    await checkPattern(screen.getByRole("dialog"), "dialog")
  })

  it("closes with Escape and returns focus to its trigger", async () => {
    const user = userEvent.setup()
    render(<RenameDialog />)
    const trigger = screen.getByRole("button", { name: "Rename session" })
    await openWithKeyboard(user, "Rename session")

    const dialog = screen.getByRole("dialog", { name: "Rename research-agent" })
    expect(dialog.contains(document.activeElement)).toBe(true)

    await user.keyboard("{Escape}")
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })

  it("closes from its corner button", async () => {
    const user = userEvent.setup()
    render(<RenameDialog />)
    await openWithKeyboard(user, "Rename session")
    await user.click(screen.getByRole("button", { name: "Close" }))
    expect(screen.queryByRole("dialog")).toBeNull()
  })
})
