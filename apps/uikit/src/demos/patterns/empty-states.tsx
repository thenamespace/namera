import { Badge } from "@namera-ai/ui/components/ui/badge"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Card, CardAction, CardHeader, CardTitle } from "@namera-ai/ui/components/ui/card"
import { Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from "@namera-ai/ui/components/ui/empty"
import { Icon, type IconSvgElement } from "@namera-ai/ui/icons/icon"
import {
  ActivityIcon,
  CalendarIcon,
  GuideIcon,
  KeyIcon,
  PlusIcon,
  PolicyIcon,
  RefreshIcon,
  SearchIcon
} from "@namera-ai/ui/icons/set"
import { IconTile } from "@namera-ai/ui/three/icon-tile"
import type { ObjectKind } from "@namera-ai/ui/three/objects"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "One object, one line, one way forward. The line says what happened and when."
}

interface EmptyState {
  readonly id: string
  readonly object: ObjectKind
  readonly title: string
  readonly line: string
  readonly action: string
  readonly icon: IconSvgElement
  readonly tone?: "deny" | "warn"
  /** Primary only for the first-run state. */
  readonly primary?: boolean
}

const STATES: ReadonlyArray<EmptyState> = [
  {
    id: "agents",
    object: "agent",
    title: "No agents yet",
    line: "Grant one a session to start.",
    action: "New session",
    icon: PlusIcon,
    primary: true
  },
  {
    id: "activity",
    object: "activity",
    title: "No activity",
    line: "Calls show up here as they happen.",
    action: "Open the docs",
    icon: GuideIcon
  },
  {
    id: "expired",
    object: "key",
    title: "Session expired",
    line: "It expired Friday at 09:00.",
    action: "Extend 7 days",
    icon: CalendarIcon,
    tone: "warn"
  },
  {
    id: "revoked",
    object: "revoke",
    title: "Session revoked",
    line: "Revoked at 14:02. The key no longer works.",
    action: "Grant a new session",
    icon: PolicyIcon,
    tone: "deny"
  },
  {
    id: "search",
    object: "ask",
    title: "No results",
    line: "Nothing matches “uniswap v4”.",
    action: "Clear search",
    icon: SearchIcon
  },
  {
    id: "offline",
    object: "chains",
    title: "Offline",
    line: "Base RPC isn't answering.",
    action: "Retry",
    icon: RefreshIcon,
    tone: "warn"
  }
]

export default function EmptyStatesDemo() {
  return (
    <div className="grid gap-16">
      <Preview className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {STATES.map((state) => (
          <Empty key={state.id} tone={state.tone ?? "default"} aria-labelledby={`empty-${state.id}`}>
            <EmptyMedia>
              <IconTile kind={state.object} size={128} />
            </EmptyMedia>
            <EmptyTitle id={`empty-${state.id}`}>{state.title}</EmptyTitle>
            <EmptyDescription>{state.line}</EmptyDescription>
            <EmptyActions>
              <Button size="sm" variant={state.primary === true ? "primary" : "secondary"}>
                <Icon icon={state.icon} />
                {state.action}
              </Button>
            </EmptyActions>
          </Empty>
        ))}
      </Preview>

      <Preview label="Inside a view" className="grid">
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>Sessions</CardTitle>
            <CardAction>
              <Badge size="sm">0 active</Badge>
            </CardAction>
          </CardHeader>
          <Empty frame="plain" aria-labelledby="empty-sessions" className="py-10">
            <EmptyMedia variant="icon">
              <Icon icon={KeyIcon} />
            </EmptyMedia>
            <EmptyTitle id="empty-sessions">No sessions</EmptyTitle>
            <EmptyDescription>Sessions you grant show up here, with what each may do.</EmptyDescription>
            <EmptyActions>
              <Button size="sm" variant="primary">
                <Icon icon={PlusIcon} />
                New session
              </Button>
              <Button size="sm" variant="ghost">
                <Icon icon={ActivityIcon} />
                View activity
              </Button>
            </EmptyActions>
          </Empty>
        </Card>
      </Preview>
    </div>
  )
}
