import { describe, expect, it } from "@effect/vitest"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList
} from "@namera-ai/ui/components/ui/command"
import { act, render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { settle } from "@ui-sdk/core/testing"

function Palette({ onAction }: { readonly onAction: (value: string) => void }) {
  return (
    <Command onAction={onAction}>
      <CommandInput aria-label="Ask Namera" />
      <CommandEmpty>No command by that name.</CommandEmpty>
      <CommandList>
        <CommandItem value="new-session">New session</CommandItem>
        <CommandItem value="switch-chain">Switch chain</CommandItem>
        <CommandItem value="revoke">Revoke arb-scout</CommandItem>
      </CommandList>
    </Command>
  )
}

describe("Command", () => {
  it("filters as you type and runs the highlighted command", async () => {
    const user = userEvent.setup()
    const ran: Array<string> = []
    render(<Palette onAction={(value) => void ran.push(value)} />)

    await user.type(screen.getByRole("combobox", { name: "Ask Namera" }), "rev")
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Revoke arb-scout"])

    await user.keyboard("{Enter}")
    expect(ran).toEqual(["revoke"])
  })

  it("says so when nothing matches", async () => {
    const user = userEvent.setup()
    render(<Palette onAction={() => {}} />)
    await user.type(screen.getByRole("combobox", { name: "Ask Namera" }), "zzz")
    expect(screen.queryAllByRole("option")).toEqual([])
    expect(screen.getByText("No command by that name.").hasAttribute("data-empty")).toBe(true)
  })

  it("opens its dialog with ⌘K", async () => {
    const user = userEvent.setup()
    render(
      <CommandDialog title="Ask Namera">
        <Palette onAction={() => {}} />
      </CommandDialog>
    )
    expect(screen.queryByRole("dialog")).toBeNull()

    await user.keyboard("{Meta>}k{/Meta}")
    await act(() => settle())
    expect(screen.getByRole("dialog", { name: "Ask Namera" })).toBeDefined()
  })
})
