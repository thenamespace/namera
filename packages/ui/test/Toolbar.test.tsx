import { describe, it } from "@effect/vitest"
import { Toolbar, ToolbarButton, ToolbarSeparator } from "@namera-ai/ui/components/ui/toolbar"
import { render } from "@testing-library/react"
import { checkPattern } from "@ui-sdk/core/testing"

describe("Toolbar", () => {
  it("follows the toolbar pattern", async () => {
    const { container } = render(
      <Toolbar aria-label="Session">
        <ToolbarButton>Pause</ToolbarButton>
        <ToolbarButton>Edit policies</ToolbarButton>
        <ToolbarSeparator />
        <ToolbarButton tone="danger">Revoke</ToolbarButton>
      </Toolbar>
    )
    await checkPattern(container, "toolbar")
  })
})
