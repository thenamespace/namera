import { describe, expect, it } from "@effect/vitest"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@namera-ai/ui/components/ui/select"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

const chains = [
  { value: "base", label: "Base" },
  { value: "sepolia", label: "Sepolia" },
  { value: "base-sepolia", label: "Base Sepolia" }
]

function ChainSelect(
  { onValueChange, virtualFocus = false }: {
    readonly onValueChange: (value: string | null) => void
    readonly virtualFocus?: boolean
  }
) {
  return (
    <Select items={chains} placeholder="Select a chain" onValueChange={onValueChange} virtualFocus={virtualFocus}>
      <SelectTrigger aria-label="Chain">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {chains.map((chain) => <SelectItem key={chain.value} value={chain.value}>{chain.label}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}

describe("Select", () => {
  // Focus moves into the open list (ui-sdk's default), so the list is checked as a listbox.
  it("opens a list that follows the listbox pattern", async () => {
    const user = userEvent.setup()
    render(<ChainSelect onValueChange={() => {}} />)
    screen.getByRole("combobox", { name: "Chain" }).focus()
    await user.keyboard("{ArrowDown}")
    await checkPattern(screen.getByRole("listbox"), "listbox")
  })

  it("follows the select-only combobox pattern with virtual focus", async () => {
    const { container } = render(<ChainSelect virtualFocus onValueChange={() => {}} />)
    await checkPattern(container, "combobox")
  })

  it("chooses a chain with the keyboard", async () => {
    const user = userEvent.setup()
    const chosen: Array<string | null> = []
    render(<ChainSelect onValueChange={(value) => void chosen.push(value)} />)

    const trigger = screen.getByRole("combobox", { name: "Chain" })
    expect(trigger.textContent).toContain("Select a chain")

    trigger.focus()
    await user.keyboard("{ArrowDown}")
    expect(document.activeElement?.textContent).toBe("Base")

    await user.keyboard("{ArrowDown}{Enter}")
    expect(chosen).toEqual(["sepolia"])
    expect(trigger.textContent).toContain("Sepolia")
    expect(document.activeElement).toBe(trigger)
  })

  it("closes on Escape without choosing", async () => {
    const user = userEvent.setup()
    const chosen: Array<string | null> = []
    render(<ChainSelect onValueChange={(value) => void chosen.push(value)} />)

    const trigger = screen.getByRole("combobox", { name: "Chain" })
    trigger.focus()
    await user.keyboard("{Enter}{ArrowDown}{Escape}")
    expect(chosen).toEqual([])
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
  })
})
