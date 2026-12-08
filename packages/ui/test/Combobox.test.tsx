import { describe, expect, it } from "@effect/vitest"
import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxControl,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValueChips
} from "@namera-ai/ui/components/ui/combobox"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

const tokens = [
  { value: "usdc", label: "USDC" },
  { value: "usdt", label: "USDT" },
  { value: "weth", label: "WETH" }
]

const items = tokens.map((token) => <ComboboxItem key={token.value} value={token.value}>{token.label}</ComboboxItem>)

describe("Combobox", () => {
  it("follows the combobox pattern", async () => {
    render(
      <Combobox items={tokens}>
        <ComboboxControl>
          <ComboboxInput aria-label="Token" />
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxList>{items}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    )
    await checkPattern(screen.getByRole("combobox", { name: "Token" }).parentElement!, "combobox")
  })

  it("filters as you type and picks with Enter", async () => {
    const user = userEvent.setup()
    let chosen: string | null = null
    render(
      <Combobox items={tokens} onValueChange={(value) => void (chosen = value)}>
        <ComboboxControl>
          <ComboboxInput aria-label="Token" />
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxEmpty>No token by that name.</ComboboxEmpty>
          <ComboboxList>{items}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    )
    await user.type(screen.getByRole("combobox", { name: "Token" }), "we")
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["WETH"])
    await user.keyboard("{ArrowDown}{Enter}")
    expect(chosen).toBe("weth")
  })

  it("shows chosen values as removable chips", async () => {
    const user = userEvent.setup()
    let chosen: ReadonlyArray<string> = []
    render(
      <Combobox
        items={tokens}
        multiple
        defaultValue={["usdc", "weth"]}
        onValueChange={(value) => void (chosen = value)}
      >
        <ComboboxControl>
          <ComboboxChips>
            <ComboboxValueChips />
            <ComboboxInput aria-label="Tokens" />
          </ComboboxChips>
        </ComboboxControl>
        <ComboboxContent>
          <ComboboxList>{items}</ComboboxList>
        </ComboboxContent>
      </Combobox>
    )
    await user.click(screen.getByRole("button", { name: "Remove USDC" }))
    expect(chosen).toEqual(["weth"])
  })
})
