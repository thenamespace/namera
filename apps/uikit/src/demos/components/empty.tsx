import { Button } from "@namera-ai/ui/components/ui/button"
import { Empty, EmptyActions, EmptyDescription, EmptyMedia, EmptyTitle } from "@namera-ai/ui/components/ui/empty"
import { Icon } from "@namera-ai/ui/icons/icon"
import { BlockedIcon, ExpiryIcon, KeyIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "What a view says when it has nothing yet, and the one action that fills it." }

export default function EmptyDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Default · deny · warn" className="grid grid-cols-3 gap-3 p-6">
        <Empty aria-labelledby="empty-sessions">
          <EmptyMedia variant="icon">
            <Icon icon={KeyIcon} />
          </EmptyMedia>
          <EmptyTitle id="empty-sessions">No sessions yet</EmptyTitle>
          <EmptyDescription>Grant an agent a session key and its calls show up here.</EmptyDescription>
          <EmptyActions>
            <Button variant="primary" size="sm">Create session</Button>
            <Button variant="ghost" size="sm">Read the docs</Button>
          </EmptyActions>
        </Empty>
        <Empty tone="deny" aria-labelledby="empty-blocked">
          <EmptyMedia variant="icon">
            <Icon icon={BlockedIcon} />
          </EmptyMedia>
          <EmptyTitle id="empty-blocked">3 calls blocked today</EmptyTitle>
          <EmptyDescription>trader tried approve() on a contract its policy doesn't name.</EmptyDescription>
          <EmptyActions>
            <Button size="sm">Review policy</Button>
          </EmptyActions>
        </Empty>
        <Empty tone="warn" aria-labelledby="empty-expired">
          <EmptyMedia variant="icon">
            <Icon icon={ExpiryIcon} />
          </EmptyMedia>
          <EmptyTitle id="empty-expired">Session expired</EmptyTitle>
          <EmptyDescription>checkout-bot's key on OP Sepolia lapsed 2 hours ago.</EmptyDescription>
          <EmptyActions>
            <Button size="sm">Renew for 7 days</Button>
          </EmptyActions>
        </Empty>
      </Preview>
    </div>
  )
}
