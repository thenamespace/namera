import { describe, expect, it } from "@effect/vitest"
import { createDataTableColumns, DataTable, DataTableMatch } from "@namera-ai/ui/components/ui/data-table"
import { render, screen, within } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"

interface Session {
  readonly id: string
  readonly agent: string
  readonly spent: number
}

const sessions: ReadonlyArray<Session> = [
  { id: "s1", agent: "trader", spent: 12.5 },
  { id: "s2", agent: "research-agent", spent: 48 },
  { id: "s3", agent: "checkout-bot", spent: 3.25 },
  { id: "s4", agent: "payroll", spent: 30 }
]

const column = createDataTableColumns<Session>()
const columns = [
  column.accessor("agent", {
    header: "Agent",
    sortFn: "alphanumeric",
    cell: (cell) => <DataTableMatch text={cell.getValue()} />
  }),
  column.accessor("spent", { header: "Spent", sortFn: "basic", meta: { align: "end" } })
]

const agentsInOrder = () =>
  screen.getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[1]?.textContent)

const renderSessions = (onSelectionChange?: (ids: ReadonlyArray<string>) => void) =>
  render(
    <DataTable
      label="Sessions"
      noun="sessions"
      columns={columns}
      data={sessions}
      getRowId={(session) => session.id}
      getRowLabel={(session) => session.agent}
      {...(onSelectionChange === undefined ? {} : { onSelectionChange })}
    />
  )

describe("DataTable", () => {
  it("sorts by a column, ascending then descending, and reports it in aria-sort", async () => {
    const user = userEvent.setup()
    renderSessions()
    const header = screen.getByRole("columnheader", { name: "Agent" })
    expect(header.getAttribute("aria-sort")).toBe("none")

    await user.click(within(header).getByRole("button", { name: "Agent" }))
    expect(header.getAttribute("aria-sort")).toBe("ascending")
    expect(agentsInOrder()).toEqual(["checkout-bot", "payroll", "research-agent", "trader"])

    await user.click(within(header).getByRole("button", { name: "Agent" }))
    expect(header.getAttribute("aria-sort")).toBe("descending")
    expect(agentsInOrder()).toEqual(["trader", "research-agent", "payroll", "checkout-bot"])
  })

  it("sorts numbers largest first, as spend is read", async () => {
    const user = userEvent.setup()
    renderSessions()
    const header = screen.getByRole("columnheader", { name: "Spent" })
    await user.click(within(header).getByRole("button", { name: "Spent" }))
    expect(header.getAttribute("aria-sort")).toBe("descending")
    expect(agentsInOrder()).toEqual(["research-agent", "payroll", "trader", "checkout-bot"])
  })

  it("selects single rows, then all rows from the header checkbox", async () => {
    const user = userEvent.setup()
    let selected: ReadonlyArray<string> = []
    renderSessions((ids) => {
      selected = ids
    })

    await user.click(screen.getByRole("checkbox", { name: "Select trader" }))
    expect(selected).toEqual(["s1"])
    expect(screen.getByText(/1 selected/)).toBeDefined()
    const all = screen.getByRole<HTMLInputElement>("checkbox", { name: "Select all sessions" })
    expect(all.indeterminate).toBe(true)

    await user.click(all)
    expect([...selected].sort()).toEqual(["s1", "s2", "s3", "s4"])
    expect(all.checked).toBe(true)

    await user.click(all)
    expect(selected).toEqual([])
  })

  it("filters rows with the search and says when nothing matches", async () => {
    const user = userEvent.setup()
    renderSessions()
    await user.type(screen.getByRole("searchbox", { name: "Search sessions" }), "bot")
    expect(agentsInOrder()).toEqual(["checkout-bot"])
    expect(screen.getByRole("row", { name: /checkout-bot/ }).querySelector("mark")?.textContent).toBe("bot")

    await user.type(screen.getByRole("searchbox", { name: "Search sessions" }), "zzz")
    expect(screen.getByText("No sessions match “botzzz”")).toBeDefined()
    await user.click(screen.getByRole("button", { name: "Clear search" }))
    expect(agentsInOrder()).toHaveLength(4)
  })
})
