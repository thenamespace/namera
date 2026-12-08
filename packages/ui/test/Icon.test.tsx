import { describe, expect, it } from "@effect/vitest"
import { Icon } from "@namera-ai/ui/icons/icon"
import { GrantGlyph } from "@namera-ai/ui/icons/namera"
import { PolicyIcon } from "@namera-ai/ui/icons/set"
import { render, screen } from "@testing-library/react"

describe("Icon", () => {
  it("is hidden from assistive technology without a label", () => {
    const { container } = render(<Icon icon={PolicyIcon} />)
    const svg = container.querySelector("svg")!
    expect(svg.getAttribute("aria-hidden")).toBe("true")
    expect(screen.queryByRole("img")).toBeNull()
  })

  it("is an image named by its label", () => {
    render(<Icon icon={GrantGlyph} label="Grant token" />)
    const svg = screen.getByRole("img", { name: "Grant token" })
    expect(svg.hasAttribute("aria-hidden")).toBe(false)
  })
})
