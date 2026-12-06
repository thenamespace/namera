import { HoverCard, HoverCardContent, HoverCardTrigger } from "@namera-ai/ui/components/ui/hover-card"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A preview of what a link points to, for people who pause on it." }

export default function HoverCardDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <div className="m-0 max-w-[520px] text-[15px] leading-[1.6] text-fg-2">
          <HoverCard>
            <HoverCardTrigger href="#research-agent">research-agent</HoverCardTrigger>
            <HoverCardContent>
              <div className="grid gap-1">
                <span className="font-sans text-sm font-medium text-fg-1">research-agent</span>
                <span className="font-mono text-xs text-fg-3">0x41b9…0d2a · Base</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-lg tracking-[-0.03em] text-fg-1">
                  32.40 <em className="text-xs not-italic text-fg-3">/ 50 USDC today</em>
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-[3px] bg-white/6">
                <i className="block h-full w-[65%] bg-white" />
              </div>
            </HoverCardContent>
          </HoverCard>{" "}
          sent 12.50 USDC to <span className="font-mono text-[13.5px]">0x91c4…0b7e</span> on Base.
        </div>
      </Preview>
    </div>
  )
}
