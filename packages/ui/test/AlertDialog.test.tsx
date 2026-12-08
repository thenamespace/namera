import { describe, expect, it } from "@effect/vitest"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@namera-ai/ui/components/ui/alert-dialog"
import { act, render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern, settle } from "@ui-sdk/core/testing"

function RevokeDialog({ onRevoke }: { readonly onRevoke: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger>Revoke</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogTitle>Revoke research-agent on 4 chains?</AlertDialogTitle>
        <AlertDialogDescription>This can't be undone.</AlertDialogDescription>
        <AlertDialogCancel>Keep access</AlertDialogCancel>
        <AlertDialogAction action={onRevoke}>Revoke on 4 chains</AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  )
}

// Opened from the keyboard, focus moves into the popup a frame later; `settle` waits for it.
const openWithKeyboard = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
  screen.getByRole("button", { name }).focus()
  await user.keyboard("{Enter}")
  await act(() => settle())
}

describe("AlertDialog", () => {
  it("follows the alert dialog pattern", async () => {
    const user = userEvent.setup()
    render(<RevokeDialog onRevoke={() => {}} />)
    await openWithKeyboard(user, "Revoke")
    await checkPattern(screen.getByRole("alertdialog"), "alertdialog")
  })

  it("starts on Cancel and ignores presses outside, so only an answer acts", async () => {
    const user = userEvent.setup()
    let revoked = 0
    render(<RevokeDialog onRevoke={() => void revoked++} />)
    await openWithKeyboard(user, "Revoke")

    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Keep access" }))
    await user.click(document.body)
    expect(screen.getByRole("alertdialog")).toBeDefined()
    expect(revoked).toBe(0)

    await user.click(screen.getByRole("button", { name: "Revoke on 4 chains" }))
    expect(revoked).toBe(1)
    expect(screen.queryByRole("alertdialog")).toBeNull()
  })
})
