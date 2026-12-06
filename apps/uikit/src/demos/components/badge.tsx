import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A small label for a status or a count. Colour only when it reports state."
}

const invoices = [
  { id: "INV-001", customer: "Olivia Martin", status: "Processing", tone: "active", pulse: true, amount: "$250.00" },
  { id: "INV-002", customer: "Jackson Lee", status: "Paid", tone: "allow", pulse: false, amount: "$150.00" },
  { id: "INV-003", customer: "Isabella Nguyen", status: "Due soon", tone: "warn", pulse: false, amount: "$350.00" },
  { id: "INV-004", customer: "William Kim", status: "Failed", tone: "deny", pulse: false, amount: "$450.00" }
] as const

export default function BadgeDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <div className="grid w-[34rem] overflow-hidden rounded-[18px] bg-ink-1 shadow-hairline">
          {invoices.map((invoice) => (
            <div
              key={invoice.id}
              className="flex items-center gap-3 px-4 py-3 not-first:border-t not-first:border-line-1"
            >
              <div className="grid flex-1 gap-1">
                <span className="font-sans text-sm font-[450] text-fg-1">{invoice.customer}</span>
                <span className="inline-flex items-center gap-1.5 font-sans text-[12.5px] text-fg-3">
                  Invoice <Badge size="sm" mono>{invoice.id}</Badge>
                </span>
              </div>
              <div className="grid justify-items-end gap-1.5">
                <Badge tone={invoice.tone} dot pulse={invoice.pulse}>{invoice.status}</Badge>
                <span className="font-sans text-xs text-fg-4 tabular-nums">{invoice.amount}</span>
              </div>
            </div>
          ))}
        </div>
      </Preview>
      <Preview label="Tones" className="flex-col items-start">
        {(["soft", "outline", "solid"] as const).map((variant) => (
          <div key={variant} className="flex flex-wrap gap-2">
            <Badge variant={variant}>Default</Badge>
            <Badge variant={variant} tone="allow">Success</Badge>
            <Badge variant={variant} tone="deny">Error</Badge>
            <Badge variant={variant} tone="active">Info</Badge>
            <Badge variant={variant} tone="warn">Warning</Badge>
          </div>
        ))}
      </Preview>
      <Preview label="Sizes and dots" className="gap-3">
        <Badge size="sm" tone="active" dot>Small</Badge>
        <Badge tone="allow" dot>Medium</Badge>
        <Badge size="lg" tone="active" dot pulse>Live</Badge>
        <Badge mono>v2.4.0</Badge>
        <Badge dot>Draft</Badge>
      </Preview>
    </div>
  )
}
