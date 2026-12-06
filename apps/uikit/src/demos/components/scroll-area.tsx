import { ScrollArea, ScrollAreaScrollToEnd } from "@namera-ai/ui/components/ui/scroll-area"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Native scrolling with thin scrollbars that show on hover, and edges that fade." }

const CALLS = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  call: ["transfer", "approve", "exactInputSingle", "balanceOf"][i % 4],
  amount: ((i * 7.31) % 48).toFixed(2),
  blocked: i % 9 === 4
}))
const CHAINS = [
  "Base",
  "Sepolia",
  "Base Sepolia",
  "Arbitrum Sepolia",
  "OP Sepolia",
  "Optimism",
  "Arbitrum One",
  "Polygon"
]

export default function ScrollAreaDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Activity log · fades, jump to latest" className="grid grid-cols-2 gap-6 p-6">
        <ScrollArea
          label="Calls by research-agent"
          fade
          className="h-72"
          overlay={<ScrollAreaScrollToEnd>Latest</ScrollAreaScrollToEnd>}
        >
          <ul className="m-0 grid list-none p-2">
            {CALLS.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 font-mono text-xs text-fg-2 hover:bg-white/3"
              >
                <span>{entry.call}()</span>
                <span className={entry.blocked ? "text-deny" : "text-fg-3"}>
                  {entry.blocked ? "blocked" : `${entry.amount} USDC`}
                </span>
              </li>
            ))}
          </ul>
        </ScrollArea>
        <ScrollArea label="Chains" orientation="horizontal" fade className="self-start">
          <div className="flex w-max gap-3 p-4">
            {CHAINS.map((chain) => (
              <div
                key={chain}
                className="grid h-24 w-40 content-end rounded-xl bg-ink-2 p-3 text-sm text-fg-1 shadow-hairline"
              >
                {chain}
                <span className="font-mono text-xs text-fg-3">0x7a3f…c91e</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </Preview>
    </div>
  )
}
