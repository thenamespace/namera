import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ActivityIcon, CalendarIcon, MenuIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Pick one option from a few. The indicator slides to the selected item." }

export default function SegmentedControlDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <SegmentedControl aria-label="View" defaultValue="list">
          <SegmentedControlItem value="list">
            <Icon icon={MenuIcon} />
            List
          </SegmentedControlItem>
          <SegmentedControlItem value="activity">
            <Icon icon={ActivityIcon} />
            Activity
          </SegmentedControlItem>
          <SegmentedControlItem value="calendar">
            <Icon icon={CalendarIcon} />
            Calendar
          </SegmentedControlItem>
        </SegmentedControl>
      </Preview>
      <Preview label="Sizes and states" className="flex-col items-start">
        <SegmentedControl aria-label="Range" defaultValue="7d" size="sm">
          {["24h", "7d", "30d", "90d"].map((range) => (
            <SegmentedControlItem key={range} value={range}>{range}</SegmentedControlItem>
          ))}
        </SegmentedControl>
        <SegmentedControl aria-label="Plan" defaultValue="pro">
          <SegmentedControlItem value="enterprise" disabled>Enterprise</SegmentedControlItem>
          <SegmentedControlItem value="pro">Pro</SegmentedControlItem>
          <SegmentedControlItem value="hobby">Hobby</SegmentedControlItem>
        </SegmentedControl>
        <SegmentedControl aria-label="Disabled" defaultValue="a" disabled>
          <SegmentedControlItem value="a">Daily</SegmentedControlItem>
          <SegmentedControlItem value="b">Weekly</SegmentedControlItem>
        </SegmentedControl>
      </Preview>
    </div>
  )
}
