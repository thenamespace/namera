import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger
} from "@namera-ai/ui/components/ui/alert-dialog"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { RevokeIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Asks before anything that can't be undone. Only an answer closes it." }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function AlertDialogDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <AlertDialog pendingAnnouncement="Revoking research-agent">
          <AlertDialogTrigger render={<Button variant="danger" />}>Revoke research-agent</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogMedia tone="deny">
              <Icon icon={RevokeIcon} size={18} />
            </AlertDialogMedia>
            <AlertDialogHeader>
              <AlertDialogTitle>Revoke research-agent on 4 chains?</AlertDialogTitle>
              <AlertDialogDescription>
                Base, Base Sepolia, Arbitrum Sepolia and OP Sepolia. The agent loses access at once; this sends 4
                transactions and can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep access</AlertDialogCancel>
              <AlertDialogAction variant="danger" action={() => wait(1400)}>Revoke on 4 chains</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Preview>
    </div>
  )
}
