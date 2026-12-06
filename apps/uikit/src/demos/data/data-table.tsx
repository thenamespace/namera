import { Button } from "@namera-ai/ui/components/ui/button"
import { createDataTableColumns, DataTable, DataTableMatch } from "@namera-ai/ui/components/ui/data-table"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CloseIcon, DeleteIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { useState } from "react"

type Status = "active" | "trialing" | "canceled" | "past due"

interface Customer {
  readonly id: string
  readonly name: string
  readonly email: string
  readonly invoice: string
  readonly status: Status
  readonly country: string
  readonly seats: number
  readonly plan: string
  readonly used: number
  readonly quota: number
  readonly renews: number
}

const FIRST = [
  "Olivia",
  "Jackson",
  "Isabella",
  "William",
  "Sofia",
  "Liam",
  "Ava",
  "Noah",
  "Mia",
  "Lucas",
  "Emma",
  "Ethan"
]
const LAST = ["Martin", "Lee", "Nguyen", "Kim", "Garcia", "Patel", "Brown", "Rossi", "Silva", "Novak"]
const COUNTRIES = ["United States", "Germany", "India", "Brazil", "Japan", "Canada", "France"]
const PLANS = ["Hobby", "Pro", "Team", "Enterprise"]
const QUOTAS = [10, 50, 100, 250, 1000]
const NOW = Date.UTC(2026, 11, 6, 14, 30)

const random = (seed: number) => {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const r = random(7)
function pick<A>(items: ReadonlyArray<A>): A {
  return items[Math.floor(r() * items.length)]!
}
const hex = (n: number) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(r() * 16)]).join("")

const CUSTOMERS: ReadonlyArray<Customer> = Array.from({ length: 400 }, (_, i) => {
  const status: Status = r() < 0.62 ? "active" : r() < 0.45 ? "trialing" : r() < 0.6 ? "past due" : "canceled"
  const quota = pick(QUOTAS)
  const hours = status === "trialing" ? r() * 20 : status === "canceled" ? -r() * 200 : 24 + r() * 400
  const first = FIRST[i % FIRST.length]!
  const last = LAST[Math.floor(i / FIRST.length) % LAST.length]!
  return {
    id: `c${i}`,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}${i >= FIRST.length * LAST.length ? i : ""}@example.com`,
    invoice: `INV-${hex(4).toUpperCase()}`,
    status,
    country: pick(COUNTRIES),
    seats: 1 + Math.floor(r() * 4),
    plan: pick(PLANS),
    used: status === "canceled" ? 0 : Math.round(r() * quota * 10) / 10,
    quota,
    renews: NOW + hours * 3600e3
  }
})

const expiry = (t: number) => {
  const hours = (t - NOW) / 3600e3
  if (hours < 0) return "ended"
  if (hours < 24) return `in ${Math.max(1, Math.round(hours))}h`
  return `in ${Math.round(hours / 24)}d`
}

const tone: Record<Status, string> = {
  active: "text-allow bg-[#0c2219] shadow-[inset_0_0_0_1px_#16452f]",
  trialing: "text-warn bg-[#2a1f0c] shadow-[inset_0_0_0_1px_#4f3a17]",
  "past due": "text-deny bg-[#2a1214] shadow-[inset_0_0_0_1px_#52222a]",
  canceled: "text-fg-3 bg-ink-3 shadow-[inset_0_0_0_1px_var(--line-2)]"
}

const initials = (name: string) => name.split(" ").map((word) => word[0]).join("")

const column = createDataTableColumns<Customer>()
const columns = [
  column.accessor("name", {
    header: "Customer",
    sortFn: "alphanumeric",
    meta: { width: 200 },
    cell: ({ row }) => (
      <div className="flex min-w-0 items-center gap-2.5 font-medium tracking-[-0.005em] text-fg-1">
        <span className="grid size-6 flex-none place-items-center rounded-full bg-ink-3 text-[10px] text-fg-2 shadow-[inset_0_0_0_1px_var(--line-3)]">
          {initials(row.original.name)}
        </span>
        <span className="truncate">
          <DataTableMatch text={row.original.name} />
        </span>
      </div>
    )
  }),
  column.accessor("email", {
    header: "Email",
    enableSorting: false,
    meta: { width: 230 },
    cell: (cell) => (
      <span className="truncate text-xs text-fg-3">
        <DataTableMatch text={cell.getValue()} />
      </span>
    )
  }),
  column.accessor("invoice", {
    header: "Invoice",
    enableSorting: false,
    meta: { width: 140 },
    cell: (cell) => <span className="font-mono text-xs text-fg-3">{cell.getValue()}</span>
  }),
  column.accessor("status", {
    header: "Status",
    sortFn: "alphanumeric",
    meta: { width: 116 },
    cell: ({ row }) => (
      <span
        className={cn(
          "inline-flex h-[22px] items-center gap-1.5 rounded-[7px] px-2 font-sans text-xs font-medium capitalize",
          tone[row.original.status]
        )}
      >
        {row.original.status !== "canceled" && <i className="size-1.5 rounded-full bg-current" />}
        {row.original.status}
      </span>
    )
  }),
  column.accessor("country", {
    header: "Country",
    sortFn: "alphanumeric",
    meta: { width: 150 },
    cell: ({ row }) => (
      <span>
        {row.original.country}
        {row.original.seats > 1 && <span className="ml-1 font-mono text-xs text-fg-3">{row.original.seats} seats</span>}
      </span>
    )
  }),
  column.accessor("plan", {
    header: "Plan",
    sortFn: "alphanumeric",
    meta: { width: 120 },
    cell: (cell) => <span className="text-fg-2">{cell.getValue()}</span>
  }),
  column.accessor((customer) => customer.used / customer.quota, {
    id: "usage",
    header: "Storage",
    sortFn: "basic",
    enableGlobalFilter: false,
    meta: { width: 150, align: "end", label: "Storage" },
    cell: ({ row }) => {
      const { used: usedGb, quota } = row.original
      const used = usedGb / quota
      return (
        <div className="grid justify-items-end gap-1.5">
          <span className="font-mono text-xs text-fg-2">
            {usedGb.toFixed(1)} <small className="text-[11px] text-fg-4">/ {quota} GB</small>
          </span>
          <div className="h-[3px] w-[72px] overflow-hidden rounded-xs bg-ink-4">
            <i
              className={cn(
                "block h-full rounded-[inherit] bg-fg-2",
                used >= 0.95 ? "bg-deny" : used >= 0.8 ? "bg-warn" : undefined
              )}
              style={{ width: `${used * 100}%` }}
            />
          </div>
        </div>
      )
    }
  }),
  column.accessor("renews", {
    header: "Renews",
    sortFn: "basic",
    enableGlobalFilter: false,
    meta: { width: 110, align: "end" },
    cell: (cell) => <span className="font-mono text-xs text-fg-3">{expiry(cell.getValue())}</span>
  })
]

export const meta = {
  description: "Sort, search, select and act on rows. Four hundred customers, about twenty rows in the DOM."
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function DataTableDemo() {
  const [canceled, setCanceled] = useState<ReadonlySet<string>>(() => new Set())
  const [customers, setCustomers] = useState(CUSTOMERS)

  return (
    <div className="grid gap-16">
      <DataTable
        label="Customers"
        noun="customers"
        columns={columns}
        data={customers}
        getRowId={(customer) => customer.id}
        getRowLabel={(customer) => customer.name}
        isRowMuted={(customer) => customer.status === "canceled"}
        initialSorting={[{ id: "usage", desc: true }]}
        initialColumnVisibility={{ invoice: false }}
        searchPlaceholder="Filter name, email, country"
        renderSelectionActions={({ rows, clear }) => {
          const cancelable = rows.filter((customer) => customer.status !== "canceled")
          return (
            <>
              <Button
                size="sm"
                variant="danger"
                disabled={cancelable.length === 0}
                onClick={async () => {
                  await wait(900)
                  const ids = new Set(cancelable.map((customer) => customer.id))
                  setCustomers((all) =>
                    all.map((
                      customer
                    ) => (ids.has(customer.id) ? { ...customer, status: "canceled", used: 0 } : customer))
                  )
                  setCanceled((all) => new Set([...all, ...ids]))
                  clear()
                }}
              >
                <Icon icon={DeleteIcon} />
                Cancel {cancelable.length > 0 ? cancelable.length : ""}
              </Button>
              <Button size="sm" variant="ghost" onClick={clear}>
                <Icon icon={CloseIcon} />
                Clear
              </Button>
            </>
          )
        }}
        footer={
          <>
            <span>Acme Inc. · billing</span>
            <span>{canceled.size > 0 ? `${canceled.size} canceled` : "sorted by storage"}</span>
          </>
        }
      />
    </div>
  )
}
