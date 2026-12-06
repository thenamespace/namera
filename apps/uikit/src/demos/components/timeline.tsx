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
import { CheckIcon, CloseIcon, EditIcon, MailIcon, UserIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Events in order, with a tone for each. Vertical or horizontal; arrow keys move between items."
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
    icon: EditIcon,
    title: "Olivia is editing the proposal",
    time: "now",
    dateTime: "2026-12-06T14:32",
    body: "Q1 roadmap · 3 sections changed"
  },
  {
    tone: "allow",
    icon: CheckIcon,
    title: "Payment received",
    time: "14:20",
    dateTime: "2026-12-06T14:20",
    body: "Invoice INV002 paid by card · $150.00"
  },
  {
    tone: "deny",
    icon: CloseIcon,
    title: "Deploy failed",
    time: "13:58",
    dateTime: "2026-12-06T13:58",
    body: "Build step exited with code 1 on main"
  },
  {
    tone: "warn",
    icon: MailIcon,
    title: "Email bounced",
    time: "Yesterday",
    dateTime: "2026-12-05T17:05",
    body: "jackson.lee@email.com could not be reached"
  },
  {
    tone: "neutral",
    icon: UserIcon,
    title: "Account created",
    time: "Dec 1",
    dateTime: "2026-12-01T09:12",
    body: "Isabella Nguyen joined the team"
  }
]

const STEPS = [
  ["complete", "Cart", "3 items"],
  ["complete", "Shipping", "Standard, 3–5 days"],
  ["current", "Payment", "Card ending 4242"],
  ["upcoming", "Review", "Check your order"],
  ["upcoming", "Done", "Order placed"]
] as const

export default function TimelineDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Activity">
        <div className="max-w-[620px] rounded-2xl bg-ink-0 px-4 pt-[22px] pb-1 shadow-hairline">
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
      <Preview label="Steps · horizontal">
        <Timeline aria-label="Checkout" orientation="horizontal" className="[--timeline-ring:var(--ink-1)]">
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
