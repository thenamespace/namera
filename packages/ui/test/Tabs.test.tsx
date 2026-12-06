import { describe, expect, it } from "@effect/vitest"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@namera-ai/ui/components/ui/tabs"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { checkPattern } from "@ui-sdk/core/testing"

function SessionTabs() {
  return (
    <Tabs defaultValue="policies">
      <TabsList aria-label="Session">
        <TabsTab value="policies">Policies</TabsTab>
        <TabsTab value="activity">Activity</TabsTab>
        <TabsTab value="chains">Chains</TabsTab>
      </TabsList>
      <TabsPanel value="policies">Spend up to 50 USDC a day.</TabsPanel>
      <TabsPanel value="activity">12 calls today.</TabsPanel>
      <TabsPanel value="chains">Base and 3 testnets.</TabsPanel>
    </Tabs>
  )
}

describe("Tabs", () => {
  it("follows the tabs pattern", async () => {
    const { container } = render(<SessionTabs />)
    await checkPattern(container, "tabs")
  })

  it("moves the selection with the arrow keys", async () => {
    const user = userEvent.setup()
    render(<SessionTabs />)
    screen.getByRole("tab", { name: "Policies" }).focus()

    await user.keyboard("{ArrowRight}")
    expect(screen.getByRole("tab", { name: "Activity" }).getAttribute("aria-selected")).toBe("true")
    expect(screen.getByRole("tabpanel").textContent).toBe("12 calls today.")

    await user.keyboard("{ArrowLeft}{ArrowLeft}")
    expect(screen.getByRole("tab", { name: "Chains" }).getAttribute("aria-selected")).toBe("true")
  })
})
