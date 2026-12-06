import { LabeledSeparator, Separator } from "@namera-ai/ui/components/ui/separator"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A 0.75px hairline. Fades at the ends when it divides open space." }

export default function SeparatorDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Horizontal">
        <div className="grid w-full max-w-md gap-4">
          <div className="grid gap-1">
            <b className="text-sm font-medium text-fg-1">research-agent</b>
            <span className="font-mono text-xs text-fg-3">0x7a3f…c91e · Base</span>
          </div>
          <Separator />
          <p className="m-0 text-sm text-fg-3">Spends up to 50 USDC a day on the Uniswap router.</p>
          <Separator fade />
          <LabeledSeparator>or</LabeledSeparator>
        </div>
      </Preview>
      <Preview label="Vertical">
        <nav aria-label="Session" className="flex h-5 items-center gap-4 text-sm text-fg-2">
          <span>Policies</span>
          <Separator orientation="vertical" />
          <span>Activity</span>
          <Separator orientation="vertical" fade />
          <span>Chains</span>
        </nav>
      </Preview>
    </div>
  )
}
