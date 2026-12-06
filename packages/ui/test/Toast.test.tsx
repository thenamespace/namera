import { describe, expect, it } from "@effect/vitest"
import { createToaster, Toaster } from "@namera-ai/ui/components/ui/toast"
import { act, render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { settle } from "@ui-sdk/core/testing"

describe("Toast", () => {
  it("shows a toast with its type and dismisses it from its close button", async () => {
    const user = userEvent.setup()
    const toaster = createToaster()
    render(<Toaster toaster={toaster} />)

    act(() => void toaster.success("Session created", { description: "research-agent on Base" }))
    await act(() => settle())
    const toast = screen.getByText("Session created").closest("[data-slot=toast]")
    expect(toast?.getAttribute("data-type")).toBe("success")
    expect(screen.getByText("research-agent on Base")).toBeDefined()

    await user.click(screen.getByRole("button", { name: "Dismiss" }))
    await act(() => settle())
    expect(screen.queryByText("Session created")).toBeNull()
  })

  it("runs its action", async () => {
    const user = userEvent.setup()
    const toaster = createToaster()
    let undone = 0
    render(<Toaster toaster={toaster} />)

    act(() => void toaster("Policy removed", { action: { label: "Undo", onAction: () => void undone++ } }))
    await act(() => settle())
    await user.click(screen.getByRole("button", { name: "Undo" }))
    expect(undone).toBe(1)
  })

  it("turns a loading toast into the promise's result", async () => {
    const toaster = createToaster()
    let finish = () => {}
    render(<Toaster toaster={toaster} />)

    act(() =>
      void toaster.promise(new Promise<void>((resolve) => (finish = resolve)), {
        loading: "Revoking on 4 chains…",
        success: "Revoked on 4 chains",
        error: "Couldn't revoke"
      })
    )
    await act(() => settle())
    expect(screen.getByText("Revoking on 4 chains…").closest("[data-slot=toast]")?.getAttribute("data-type")).toBe(
      "loading"
    )

    await act(async () => {
      finish()
      await settle()
    })
    expect(screen.getByText("Revoked on 4 chains").closest("[data-slot=toast]")?.getAttribute("data-type")).toBe(
      "success"
    )
  })
})
