import { describe, expect, it } from "@effect/vitest"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger
} from "@namera-ai/ui/components/ui/sidebar"
import { act, render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { settle } from "@ui-sdk/core/testing"

function Console() {
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <SidebarTrigger />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive tooltip="Sessions">Sessions</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>Sessions</SidebarInset>
    </SidebarProvider>
  )
}

describe("Sidebar", () => {
  it("collapses to the icon rail with ⌘B and expands again", async () => {
    const user = userEvent.setup()
    render(<Console />)
    const sidebar = screen.getByRole("complementary", { name: "App" })
    expect(sidebar.getAttribute("data-state")).toBe("expanded")

    await user.keyboard("{Meta>}b{/Meta}")
    await act(() => settle())
    expect(sidebar.getAttribute("data-state")).toBe("collapsed")
    expect(screen.getByRole("button", { name: "Expand sidebar" }).getAttribute("aria-expanded")).toBe("false")

    await user.keyboard("{Meta>}b{/Meta}")
    await act(() => settle())
    expect(sidebar.getAttribute("data-state")).toBe("expanded")
  })

  it("toggles from its trigger and marks the current page", async () => {
    const user = userEvent.setup()
    render(<Console />)
    await user.click(screen.getByRole("button", { name: "Collapse sidebar" }))
    expect(screen.getByRole("complementary", { name: "App" }).getAttribute("data-state")).toBe("collapsed")
    expect(screen.getByRole("button", { name: "Sessions" }).getAttribute("aria-current")).toBe("page")
  })
})
