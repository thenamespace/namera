import { Button } from "@namera-ai/ui/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@namera-ai/ui/components/ui/dialog"
import { Input } from "@namera-ai/ui/components/ui/input"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A focused task over the page. Escape, an outside press or Close returns you." }

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export default function DialogDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <Dialog>
          <DialogTrigger render={<Button />}>Edit profile</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>Make changes to your profile here. Save when you're done.</DialogDescription>
            </DialogHeader>
            <Input aria-label="Name" defaultValue="Olivia Martin" />
            <DialogFooter>
              <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
              <DialogClose render={<Button variant="primary" />} action={() => wait(900)}>Save</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Preview>
      <Preview label="Nested">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>View order</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Order #3210</DialogTitle>
              <DialogDescription>
                Placed on March 4. Ships in 2–3 business days.
              </DialogDescription>
            </DialogHeader>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-[13px]">
              <dt className="text-fg-3">Customer</dt>
              <dd className="m-0 text-right text-fg-1">Olivia Martin</dd>
              <dt className="text-fg-3">Items</dt>
              <dd className="m-0 text-right text-fg-1">2 × Desk lamp</dd>
              <dt className="text-fg-3">Total</dt>
              <dd className="m-0 text-right text-fg-1 tabular-nums">$129.00</dd>
            </dl>
            <DialogFooter>
              <Dialog>
                <DialogTrigger render={<Button variant="ghost" className="mr-auto" />}>Shipping address</DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Shipping address</DialogTitle>
                    <DialogDescription>The dialog behind steps back while this one is open.</DialogDescription>
                  </DialogHeader>
                  <address className="rounded-[10px] bg-ink-1 px-3 py-2.5 text-[13px] leading-[1.6] not-italic text-fg-2 shadow-hairline">
                    Olivia Martin<br />1234 Main Street<br />Springfield, IL 62704
                  </address>
                </DialogContent>
              </Dialog>
              <DialogClose render={<Button variant="primary" />}>Done</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Preview>
    </div>
  )
}
