import { HoverCard, HoverCardContent, HoverCardTrigger } from "@namera-ai/ui/components/ui/hover-card"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A preview of what a link points to, for people who pause on it." }

export default function HoverCardDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <div className="m-0 max-w-[520px] text-[15px] leading-[1.6] text-fg-2">
          Designed by{" "}
          <HoverCard>
            <HoverCardTrigger href="#olivia">@olivia</HoverCardTrigger>
            <HoverCardContent>
              <div className="grid gap-1">
                <span className="font-sans text-sm font-medium text-fg-1">Olivia Martin</span>
                <span className="text-xs text-fg-3">Product designer at Acme. Joined March 2021.</span>
              </div>
              <div className="flex items-baseline gap-4 text-xs text-fg-3">
                <span>
                  <strong className="font-medium text-fg-1">1,284</strong> followers
                </span>
                <span>
                  <strong className="font-medium text-fg-1">312</strong> following
                </span>
              </div>
            </HoverCardContent>
          </HoverCard>{" "}
          and shipped to everyone last week.
        </div>
      </Preview>
    </div>
  )
}
