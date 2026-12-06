import { describe, expect, it } from "@effect/vitest"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Empty, EmptyActions, EmptyDescription, EmptyTitle } from "@namera-ai/ui/components/ui/empty"
import { render, screen } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"

describe("Empty", () => {
  it("names the view by its title and runs its action", async () => {
    const user = userEvent.setup()
    let created = 0
    render(
      <Empty aria-labelledby="no-sessions">
        <EmptyTitle id="no-sessions">No sessions yet</EmptyTitle>
        <EmptyDescription>Grant an agent a session key to see it here.</EmptyDescription>
        <EmptyActions>
          <Button variant="primary" onClick={() => void created++}>Create session</Button>
        </EmptyActions>
      </Empty>
    )

    expect(screen.getByRole("region", { name: "No sessions yet" })).toBeDefined()
    await user.click(screen.getByRole("button", { name: "Create session" }))
    expect(created).toBe(1)
  })
})
