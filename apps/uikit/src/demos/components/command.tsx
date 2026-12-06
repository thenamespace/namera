import { Button } from "@namera-ai/ui/components/ui/button"
import {
  Command,
  CommandCrumb,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandList,
  CommandPage,
  CommandSeparator,
  CommandShortcut
} from "@namera-ai/ui/components/ui/command"
import { toast, Toaster } from "@namera-ai/ui/components/ui/toast"
import { Icon } from "@namera-ai/ui/icons/icon"
import {
  AgentIcon,
  ChainsIcon,
  ChevronLeftIcon,
  GasIcon,
  KeyIcon,
  PasskeyIcon,
  PlusIcon,
  RevokeIcon,
  SpendIcon
} from "@namera-ai/ui/icons/set"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "The ⌘K palette: search, groups, pages, and key hints. Opens from anywhere." }

const CHAINS = ["Base", "Sepolia", "Base Sepolia", "Arbitrum Sepolia", "OP Sepolia"]

function Palette({ onDone }: { readonly onDone?: () => void }) {
  const [pages, setPages] = useState<Array<string>>([])
  const page = pages.at(-1)
  return (
    <Command
      pages={pages}
      onPagesChange={setPages}
      loop
      onAction={(value) => {
        if (value === "back") return setPages((stack) => stack.slice(0, -1))
        toast.success(CHAINS.includes(value) ? `Switched to ${value}` : "Draft ready to review", { description: value })
        onDone?.()
      }}
    >
      <CommandInput
        aria-label="Ask Namera"
        placeholder={page === undefined ? "Tell your agent what it may do…" : "Search chains…"}
        {...(page === undefined ? {} : { leading: <CommandCrumb>{page}</CommandCrumb> })}
      />
      <CommandEmpty>No command by that name.</CommandEmpty>
      <CommandList>
        <CommandPage>
          <CommandGroup>
            <CommandGroupLabel>Prompts</CommandGroupLabel>
            <CommandItem value="Give research-agent a $50/day USDC session" keywords={["budget", "allowance"]}>
              <CommandItemIcon>
                <Icon icon={SpendIcon} />
              </CommandItemIcon>
              <CommandItemText />
            </CommandItem>
            <CommandItem value="Let dca-trader swap on Uniswap, nothing else" keywords={["trade", "dex"]}>
              <CommandItemIcon>
                <Icon icon={AgentIcon} />
              </CommandItemIcon>
              <CommandItemText />
            </CommandItem>
            <CommandItem value="Cap gas at 0.01 ETH a day" keywords={["fees"]}>
              <CommandItemIcon>
                <Icon icon={GasIcon} />
              </CommandItemIcon>
              <CommandItemText />
            </CommandItem>
            <CommandItem value="Revoke arb-scout on every chain" keywords={["remove", "stop"]} data-danger="">
              <CommandItemIcon>
                <Icon icon={RevokeIcon} />
              </CommandItemIcon>
              <CommandItemText />
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup>
            <CommandGroupLabel>Actions</CommandGroupLabel>
            <CommandItem value="New session" shortcut="mod+shift+n">
              <CommandItemIcon>
                <Icon icon={PlusIcon} />
              </CommandItemIcon>
              New session
              <CommandShortcut />
            </CommandItem>
            <CommandItem value="Add passkey owner">
              <CommandItemIcon>
                <Icon icon={PasskeyIcon} />
              </CommandItemIcon>
              Add passkey owner
            </CommandItem>
            <CommandItem value="chain" label="Switch chain" page="Chain">
              <CommandItemIcon>
                <Icon icon={ChainsIcon} />
              </CommandItemIcon>
              Switch chain…
            </CommandItem>
            <CommandItem value="Import grant" disabled>
              <CommandItemIcon>
                <Icon icon={KeyIcon} />
              </CommandItemIcon>
              Import grant · needs an owner
            </CommandItem>
          </CommandGroup>
        </CommandPage>
        <CommandPage value="Chain">
          {CHAINS.map((chain) => (
            <CommandItem key={chain} value={chain}>
              <CommandItemIcon>
                <Icon icon={ChainsIcon} />
              </CommandItemIcon>
              {chain}
            </CommandItem>
          ))}
          <CommandItem value="back">
            <CommandItemIcon mirror>
              <Icon icon={ChevronLeftIcon} />
            </CommandItemIcon>
            Go back
          </CommandItem>
        </CommandPage>
      </CommandList>
      <CommandFooter>
        <CommandHint keys={["↑", "↓"]}>move</CommandHint>
        <CommandHint keys={["↵"]}>draft</CommandHint>
        <CommandHint keys={["⌫"]}>back</CommandHint>
        <span className="ms-auto text-fg-4">Drafts only. You sign.</span>
      </CommandFooter>
    </Command>
  )
}

export default function CommandDemo() {
  const [open, setOpen] = useState(false)
  return (
    <div className="grid gap-6">
      <Toaster />
      <Preview label="Inline" className="p-6">
        <div className="w-[min(640px,100%)]">
          <Palette />
        </div>
      </Preview>
      <Preview label="Dialog · ⌘K">
        <Button kbd="⌘K" onClick={() => setOpen(true)}>Ask Namera</Button>
        <CommandDialog open={open} onOpenChange={setOpen} title="Ask Namera">
          <Palette onDone={() => setOpen(false)} />
        </CommandDialog>
      </Preview>
    </div>
  )
}
