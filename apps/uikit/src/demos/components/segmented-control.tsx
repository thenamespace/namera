import { SegmentedControl, SegmentedControlItem } from "@namera-ai/ui/components/ui/segmented-control"
import { Icon } from "@namera-ai/ui/icons/icon"
import { AllowedIcon, BlockedIcon, LogIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "One choice from a few; a glass indicator springs to the checked item." }

export default function SegmentedControlDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <SegmentedControl aria-label="Activity filter" defaultValue="all">
          <SegmentedControlItem value="all">
            <Icon icon={LogIcon} />
            All
          </SegmentedControlItem>
          <SegmentedControlItem value="allowed">
            <Icon icon={AllowedIcon} />
            Allowed
          </SegmentedControlItem>
          <SegmentedControlItem value="denied">
            <Icon icon={BlockedIcon} />
            Denied
          </SegmentedControlItem>
        </SegmentedControl>
      </Preview>
      <Preview label="Sizes and states" className="flex-col">
        <SegmentedControl aria-label="Range" defaultValue="7d" size="sm">
          {["24h", "7d", "30d", "90d"].map((range) => (
            <SegmentedControlItem key={range} value={range}>{range}</SegmentedControlItem>
          ))}
        </SegmentedControl>
        <SegmentedControl aria-label="Network" defaultValue="testnet">
          <SegmentedControlItem value="mainnet" disabled>Mainnet</SegmentedControlItem>
          <SegmentedControlItem value="testnet">Testnet</SegmentedControlItem>
          <SegmentedControlItem value="devnet">Devnet</SegmentedControlItem>
        </SegmentedControl>
        <SegmentedControl aria-label="Disabled" defaultValue="a" disabled>
          <SegmentedControlItem value="a">Daily</SegmentedControlItem>
          <SegmentedControlItem value="b">Weekly</SegmentedControlItem>
        </SegmentedControl>
      </Preview>
    </div>
  )
}
