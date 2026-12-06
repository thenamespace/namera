import { Calendar } from "@namera-ai/ui/components/ui/calendar"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Lit-metal selected days, ranges joined into one bar, a blue dot on today." }

export default function CalendarDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <Calendar today="2026-12-06" defaultValue="2026-12-18" />
      </Preview>
      <Preview label="Range across two months">
        <Calendar mode="range" today="2026-12-06" months={2} defaultValue={["2026-12-08", "2026-12-14"]} />
      </Preview>
      <Preview label="Unavailable weekends · min date">
        <Calendar today="2026-12-06" min="2026-12-06" unavailable={{ weekday: [0, 6] }} />
      </Preview>
    </div>
  )
}
