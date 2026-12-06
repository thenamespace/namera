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
    <div className="grid gap-6">
      <Preview>
        <Dialog>
          <DialogTrigger render={<Button />}>Rename session</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rename research-agent</DialogTitle>
              <DialogDescription>The name shows in Activity and on every grant this session holds.</DialogDescription>
            </DialogHeader>
            <Input aria-label="Session name" defaultValue="research-agent" />
            <DialogFooter>
              <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
              <DialogClose render={<Button variant="primary" />} action={() => wait(900)}>Save</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Preview>
      <Preview label="Nested">
        <Dialog>
          <DialogTrigger render={<Button variant="outline" />}>Review grant</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Grant for dca-trader</DialogTitle>
              <DialogDescription>
                Spend up to 50 USDC a day on Base until Dec 13. Everything else is denied.
              </DialogDescription>
            </DialogHeader>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-[13px]">
              <dt className="text-fg-3">Account</dt>
              <dd className="m-0 text-right font-mono text-fg-1">0x7a3f…c91e</dd>
              <dt className="text-fg-3">Policy</dt>
              <dd className="m-0 text-right font-mono text-fg-1">Policy.spend</dd>
              <dt className="text-fg-3">Chains</dt>
              <dd className="m-0 text-right text-fg-1">Base, Base Sepolia</dd>
            </dl>
            <DialogFooter>
              <Dialog>
                <DialogTrigger render={<Button variant="ghost" className="mr-auto" />}>Show code</DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Grant.create</DialogTitle>
                    <DialogDescription>The dialog behind steps back while this one is open.</DialogDescription>
                  </DialogHeader>
                  <code className="block rounded-[10px] bg-black/45 px-3 py-2.5 font-mono text-[11.5px] text-[#b9c4d0] shadow-hairline">
                    Grant.create(&#123; policies: [Policy.spend(&#123; amount: 50_000000n &#125;)] &#125;)
                  </code>
                </DialogContent>
              </Dialog>
              <DialogClose render={<Button variant="primary" />}>Approve</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Preview>
    </div>
  )
}
