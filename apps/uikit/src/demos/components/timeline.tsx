import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  type TimelineTone
} from "@namera-ai/ui/components/ui/timeline"
import { Icon, type IconSvgElement } from "@namera-ai/ui/icons/icon"
import { AllowedIcon, BlockedIcon, ExecuteIcon, KeyIcon, RevokeIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "What an agent did, in order: allowed, blocked, revoked. Arrow keys move between events."
}

const EVENTS: ReadonlyArray<{
  readonly tone: TimelineTone
  readonly icon: IconSvgElement
  readonly title: string
  readonly time: string
  readonly dateTime: string
  readonly body: string
}> = [
  {
    tone: "active",
    icon: ExecuteIcon,
    title: "Swapping 12.5 USDC for WETH",
    time: "now",
    dateTime: "2026-12-06T14:32",
    body: "exactInputSingle on the Uniswap router, Base"
  },
  {
    tone: "allow",
    icon: AllowedIcon,
    title: "Transfer allowed",
    time: "14:20",
    dateTime: "2026-12-06T14:20",
    body: "transfer(0x52c9…78aa, 18.75) · 31.25 of 50 USDC today"
  },
  {
    tone: "deny",
    icon: BlockedIcon,
    title: "Approve blocked",
    time: "13:58",
    dateTime: "2026-12-06T13:58",
    body: "approve(0x9f1e…, max) names a spender the policy doesn't allow"
  },
  {
    tone: "warn",
    icon: RevokeIcon,
    title: "Session revoked on OP Sepolia",
    time: "Yesterday",
    dateTime: "2026-12-05T17:05",
    body: "Ada revoked checkout-bot's key with a passkey"
  },
  {
    tone: "neutral",
    icon: KeyIcon,
    title: "Grant created",
    time: "Dec 1",
    dateTime: "2026-12-01T09:12",
    body: "Grant.create · 50 USDC a day, 60 calls an hour, 7 days"
  }
]

const STEPS = [
  ["complete", "Session key", "Generated on device"],
  ["complete", "Policies", "Spend, rate limit"],
  ["current", "Sign", "Passkey on 0x7a3f…c91e"],
  ["upcoming", "Enable", "First user operation"],
  ["upcoming", "Hand off", "Grant.toAccount"]
] as const

export default function TimelineDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Activity · research-agent" className="block p-6">
        <div className="mx-auto max-w-[620px] rounded-[18px] bg-ink-2 px-4 pt-[22px] pb-1 shadow-lift-2">
          <Timeline aria-label="Activity">
            {EVENTS.map((event) => (
              <TimelineItem key={event.dateTime} tone={event.tone}>
                <TimelineMarker>
                  <Icon icon={event.icon} />
                </TimelineMarker>
                <TimelineConnector />
                <TimelineTitle>{event.title}</TimelineTitle>
                <TimelineTime dateTime={event.dateTime}>{event.time}</TimelineTime>
                <TimelineDescription>{event.body}</TimelineDescription>
              </TimelineItem>
            ))}
          </Timeline>
        </div>
      </Preview>
      <Preview label="Lifecycle · horizontal" className="block p-8">
        <Timeline aria-label="Granting a session" orientation="horizontal" className="[--timeline-ring:var(--ink-1)]">
          {STEPS.map(([status, title, body]) => (
            <TimelineItem key={title} status={status}>
              <TimelineMarker />
              <TimelineConnector />
              <TimelineTitle>{title}</TimelineTitle>
              <TimelineDescription>{body}</TimelineDescription>
            </TimelineItem>
          ))}
        </Timeline>
      </Preview>
    </div>
  )
}
