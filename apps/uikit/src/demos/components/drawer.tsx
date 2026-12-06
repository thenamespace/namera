import { Button } from "@namera-ai/ui/components/ui/button"
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from "@namera-ai/ui/components/ui/drawer"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A panel that slides in from an edge. Bottom sheets drag between resting points." }

const DETAILS: ReadonlyArray<readonly [string, string, boolean?]> = [
  ["Plan", "Pro"],
  ["Seats", "8 of 10"],
  ["Billing", "Monthly"],
  ["Payment", "Card expired", true]
]

const FEED = [
  ["allow", "Payment received", "Olivia Martin · 2m ago"],
  ["deny", "Payment failed", "Jackson Lee · 9m ago"],
  ["allow", "Invoice sent", "Isabella Nguyen · 14m ago"],
  ["active", "New sign-up", "William Kim · 1h ago"],
  ["allow", "Payment received", "Sofia Davis · 2h ago"],
  ["allow", "Refund issued", "Liam Johnson · 3h ago"],
  ["deny", "Card declined", "Emma Brown · 5h ago"]
] as const

const tone = { allow: "bg-allow", deny: "bg-deny", active: "bg-active" }

export default function DrawerDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Side sheet">
        <Sheet>
          <SheetTrigger render={<Button />}>Open subscription</SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Acme Inc.</SheetTitle>
              <SheetDescription>Pro plan · renews April 1</SheetDescription>
            </SheetHeader>
            <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto p-5">
              <div className="grid gap-2.5">
                <span className="font-mono text-[10.5px] tracking-[0.08em] text-fg-3 uppercase">Storage used</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-[22px] tracking-[-0.03em] text-fg-1">
                    32.4 <em className="text-[13px] not-italic text-fg-3">/ 50 GB</em>
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-[3px] bg-ink-4">
                  <i className="block h-full w-[65%] rounded-[inherit] bg-fg-1" />
                </div>
              </div>
              <ul className="m-0 grid list-none rounded-xl p-0 shadow-[inset_0_0_0_1px_var(--line-2)]">
                {DETAILS.map(([k, v, deny]) => (
                  <li
                    key={k}
                    className="flex justify-between gap-3 border-b-[1px] border-line-1 px-3 py-2.5 text-[13px] last:border-b-0"
                  >
                    <span className="text-fg-3">{k}</span>
                    <b className={deny ? "font-normal text-deny" : "font-normal text-fg-1"}>{v}</b>
                  </li>
                ))}
              </ul>
            </div>
            <SheetFooter>
              <SheetClose render={<Button variant="danger" className="mr-auto" />}>Cancel plan…</SheetClose>
              <SheetClose render={<Button variant="ghost" />}>Close</SheetClose>
              <Button variant="primary">Upgrade</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
        <Sheet side="left">
          <SheetTrigger render={<Button variant="outline" />}>From the left</SheetTrigger>
          <SheetContent variant="attached">
            <SheetHeader>
              <SheetTitle>Navigation</SheetTitle>
              <SheetDescription>Attached to the left edge.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </Preview>
      <Preview label="Bottom sheet · snap points">
        <Drawer snapPoints={[0.35, 0.6, 1]} defaultSnapPoint={0.35} expandOnScroll>
          <DrawerTrigger render={<Button />}>Activity</DrawerTrigger>
          <DrawerContent className="h-[calc(100dvh-48px)]">
            <DrawerHandle aria-label="Resize" />
            <DrawerHeader className="pt-1 pr-5">
              <DrawerTitle>Activity</DrawerTitle>
              <DrawerDescription>Recent events across your workspace.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody className="gap-0 px-3 pt-1.5">
              {FEED.map(([t, call, where]) => (
                <div
                  key={`${call}-${where}`}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-b-[1px] border-line-1 px-2 py-2.5"
                >
                  <i className={`size-[7px] rounded-full ${tone[t]}`} />
                  <span className="grid gap-1">
                    <b className="text-[13px] font-normal text-fg-1">{call}</b>
                    <span className="text-xs text-fg-3">{where}</span>
                  </span>
                </div>
              ))}
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      </Preview>
    </div>
  )
}
