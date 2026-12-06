import { Button } from "@namera-ai/ui/components/ui/button"
import { Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from "@namera-ai/ui/components/ui/empty"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ExpiryIcon, MailIcon, WarningIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "What a view shows when it has nothing yet, and the action that fills it." }

export default function EmptyDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Default · deny · warn" className="grid grid-cols-3 gap-3">
        <Empty aria-labelledby="empty-inbox">
          <EmptyMedia variant="icon">
            <Icon icon={MailIcon} />
          </EmptyMedia>
          <EmptyTitle id="empty-inbox">No messages yet</EmptyTitle>
          <EmptyDescription>When someone writes to you, their messages show up here.</EmptyDescription>
          <EmptyActions>
            <Button variant="primary" size="sm">New message</Button>
            <Button variant="ghost" size="sm">Learn more</Button>
          </EmptyActions>
        </Empty>
        <Empty tone="deny" aria-labelledby="empty-blocked">
          <EmptyMedia variant="icon">
            <Icon icon={WarningIcon} />
          </EmptyMedia>
          <EmptyTitle id="empty-blocked">Couldn't load projects</EmptyTitle>
          <EmptyDescription>Something went wrong on our side. Try again in a moment.</EmptyDescription>
          <EmptyActions>
            <Button size="sm">Try again</Button>
          </EmptyActions>
        </Empty>
        <Empty tone="warn" aria-labelledby="empty-expired">
          <EmptyMedia variant="icon">
            <Icon icon={ExpiryIcon} />
          </EmptyMedia>
          <EmptyTitle id="empty-expired">Trial ended</EmptyTitle>
          <EmptyDescription>Your free trial ended 2 days ago. Your data is kept for 30 days.</EmptyDescription>
          <EmptyActions>
            <Button size="sm">Choose a plan</Button>
          </EmptyActions>
        </Empty>
      </Preview>
    </div>
  )
}
