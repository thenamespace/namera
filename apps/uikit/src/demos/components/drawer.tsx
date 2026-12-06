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

export const meta = { description: "A side sheet for details, a bottom sheet you can drag between resting points." }

const POLICIES: ReadonlyArray<readonly [string, string, boolean?]> = [
  ["Spend", "50 USDC / day"],
  ["Contracts", "SwapRouter02 only"],
  ["Rate", "10 calls / hour"],
  ["Everything else", "denied", true]
]

const FEED = [
  ["allow", "transfer 12.50 USDC", "Base · 2m ago"],
  ["deny", "approve(0x91c4…0b7e)", "Base · 9m ago"],
  ["allow", "exactInputSingle", "Base Sepolia · 14m ago"],
  ["active", "Session.from", "OP Sepolia · 1h ago"],
  ["allow", "transfer 4.00 USDC", "Base · 2h ago"],
  ["allow", "transfer 18.20 USDC", "Arbitrum Sepolia · 3h ago"],
  ["deny", "setApprovalForAll", "Base · 5h ago"]
] as const

const tone = {
  allow: "bg-allow shadow-[0_0_8px_var(--allow)]",
  deny: "bg-deny shadow-[0_0_8px_var(--deny)]",
  active: "bg-active shadow-[0_0_8px_var(--active)]"
}

export default function DrawerDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Side sheet">
        <Sheet>
          <SheetTrigger render={<Button />}>Open dca-trader</SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>dca-trader</SheetTitle>
              <SheetDescription>Session on Base · expires Dec 13, 09:41</SheetDescription>
            </SheetHeader>
            <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto p-5">
              <div className="grid gap-2.5">
                <span className="font-mono text-[10.5px] tracking-[0.08em] text-fg-3 uppercase">Spent today</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-[22px] tracking-[-0.03em] text-fg-1">
                    32.40 <em className="text-[13px] not-italic text-fg-3">/ 50 USDC</em>
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-[3px] bg-white/6">
                  <i className="block h-full w-[65%] rounded-[inherit] bg-linear-to-r from-white/50 to-white" />
                </div>
              </div>
              <ul className="m-0 grid list-none rounded-xl p-0 shadow-[inset_0_0_0_0.75px_var(--line-2)]">
                {POLICIES.map(([k, v, deny]) => (
                  <li
                    key={k}
                    className="flex justify-between gap-3 border-b-[0.75px] border-line-1 px-3 py-2.5 text-[13px] last:border-b-0"
                  >
                    <span className="text-fg-3">{k}</span>
                    <b className={deny ? "font-normal text-deny" : "font-normal text-fg-1"}>{v}</b>
                  </li>
                ))}
              </ul>
            </div>
            <SheetFooter>
              <SheetClose render={<Button variant="danger" className="mr-auto" />}>Revoke…</SheetClose>
              <SheetClose render={<Button variant="ghost" />}>Close</SheetClose>
              <Button variant="primary">Edit policies</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
        <Sheet side="left">
          <SheetTrigger render={<Button variant="outline" />}>From the left</SheetTrigger>
          <SheetContent variant="attached">
            <SheetHeader>
              <SheetTitle>Chains</SheetTitle>
              <SheetDescription>Where this account is deployed.</SheetDescription>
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
              <DrawerDescription>Every call your agents made, allowed or denied.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody className="gap-0 px-3 pt-1.5">
              {FEED.map(([t, call, where]) => (
                <div
                  key={`${call}-${where}`}
                  className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-b-[0.75px] border-line-1 px-2 py-2.5"
                >
                  <i className={`size-[7px] rounded-full ${tone[t]}`} />
                  <span className="grid gap-1">
                    <b className="font-mono text-[13px] font-normal text-fg-1">{call}</b>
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
