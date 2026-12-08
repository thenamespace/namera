import { describe, expect, it } from "@effect/vitest"
import { Listbox, ListboxItem, ListboxItemIndicator } from "@namera-ai/ui/components/ui/listbox"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

const chains = ["Base", "Sepolia", "Base Sepolia", "Arbitrum Sepolia", "OP Sepolia"]

describe("Listbox", () => {
  it("follows the listbox pattern", async () => {
    render(
      <Listbox aria-label="Chains" defaultValue="Base">
        {chains.map((chain) => (
          <ListboxItem key={chain} value={chain}>
            {chain}
            <ListboxItemIndicator />
          </ListboxItem>
        ))}
      </Listbox>
    )
    await checkPattern(screen.getByRole("listbox"), "listbox")
  })

  it("toggles chains in a multiple list", async () => {
    const user = userEvent.setup()
    let selected: ReadonlyArray<string> = []
    render(
      <Listbox aria-label="Chains" multiple onValueChange={(value: Array<string>) => void (selected = value)}>
        {chains.map((chain) => (
          <ListboxItem key={chain} value={chain}>
            {chain}
            <ListboxItemIndicator checkbox />
          </ListboxItem>
        ))}
      </Listbox>
    )
    await user.click(screen.getByRole("option", { name: "Base" }))
    await user.click(screen.getByRole("option", { name: "OP Sepolia" }))
    expect(selected).toEqual(["Base", "OP Sepolia"])
    expect(screen.getByRole("option", { name: "OP Sepolia" }).getAttribute("aria-selected")).toBe("true")
  })
})
