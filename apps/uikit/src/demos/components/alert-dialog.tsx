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
import { DeleteIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A modal that interrupts to confirm an important action. Only an answer closes it." }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function AlertDialogDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <AlertDialog pendingAnnouncement="Deleting account">
          <AlertDialogTrigger render={<Button variant="danger" />}>Delete account</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogMedia tone="deny">
              <Icon icon={DeleteIcon} size={18} />
            </AlertDialogMedia>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently deletes your account and removes your data from our servers. It can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction variant="danger" action={() => wait(1400)}>Delete account</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Preview>
    </div>
  )
}
