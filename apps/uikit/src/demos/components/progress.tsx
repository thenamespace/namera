import { ProgressBar } from "@namera-ai/ui/components/ui/progress"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A task under way: a lit bar that turns green when done, a sweep while unknown." }

const CHAINS = [["Base", 100], ["Sepolia", 100], ["Base Sepolia", 64], ["Arbitrum Sepolia", 12], [
  "OP Sepolia",
  0
]] as const

export default function ProgressDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Deploying the account on five chains">
        <div className="grid w-full max-w-md gap-5">
          {CHAINS.map(([chain, value]) => <ProgressBar key={chain} label={chain} value={value} size={4} />)}
        </div>
      </Preview>
      <Preview label="Indeterminate · failed">
        <div className="grid w-full max-w-md gap-5">
          <ProgressBar label="Waiting for the bundler" value={null} showValue={false} />
          <ProgressBar label="Arbitrum Sepolia · reverted" value={40} tone="deny" />
        </div>
      </Preview>
    </div>
  )
}
