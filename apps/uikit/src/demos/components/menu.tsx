import { Button } from "@namera-ai/ui/components/ui/button"
import {
  ContextMenu,
  ContextMenuTrigger,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuIconTrigger,
  MenuItem,
  MenuItemIcon,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger
} from "@namera-ai/ui/components/ui/menu"
import { toast, Toaster } from "@namera-ai/ui/components/ui/toast"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ChainsIcon, CopyIcon, ExternalLinkIcon, MoreIcon, RevokeIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Actions for a row or a page: shortcuts, checks, submenus, and a red Revoke." }

const CHAINS = ["Base", "Base Sepolia", "Arbitrum Sepolia", "OP Sepolia"]

function SessionMenuItems() {
  return (
    <>
      <MenuItem value="copy" shortcut="mod+c">
        <MenuItemIcon>
          <Icon icon={CopyIcon} />
        </MenuItemIcon>
        Copy token
        <MenuShortcut />
      </MenuItem>
      <MenuSub>
        <MenuSubTrigger>
          <MenuItemIcon>
            <Icon icon={ExternalLinkIcon} />
          </MenuItemIcon>
          View on explorer
        </MenuSubTrigger>
        <MenuSubContent>
          {CHAINS.map((chain) => <MenuItem key={chain} value={`explorer:${chain}`}>{chain}</MenuItem>)}
        </MenuSubContent>
      </MenuSub>
      <MenuSeparator />
      <MenuItem value="revoke" destructive>
        <MenuItemIcon>
          <Icon icon={RevokeIcon} />
        </MenuItemIcon>
        Revoke…
      </MenuItem>
    </>
  )
}

const run = (value: string) => void toast(value === "copy" ? "Session token copied" : value)

export default function MenuDemo() {
  return (
    <div className="grid gap-6">
      <Toaster />
      <Preview label="Session row">
        <div className="flex w-[min(480px,100%)] items-center gap-3 rounded-2xl bg-white/2 px-4 py-3 shadow-[inset_0_0_0_0.75px_var(--line-2)]">
          <span className="grid flex-1 gap-1">
            <span className="font-sans text-sm font-medium text-fg-1">research-agent</span>
            <span className="font-mono text-xs text-fg-3">0x7a3f…c91e · 4 chains</span>
          </span>
          <Menu onAction={run}>
            <MenuIconTrigger aria-label="Session actions">
              <Icon icon={MoreIcon} />
            </MenuIconTrigger>
            <MenuContent align="end">
              <SessionMenuItems />
            </MenuContent>
          </Menu>
        </div>
      </Preview>
      <Preview label="Checks and radios">
        <Menu>
          <MenuTrigger render={<Button variant="outline" />}>View</MenuTrigger>
          <MenuContent>
            <MenuGroup>
              <MenuGroupLabel>Show</MenuGroupLabel>
              <MenuCheckboxItem value="allowed" defaultChecked>Allowed calls</MenuCheckboxItem>
              <MenuCheckboxItem value="denied" defaultChecked>Denied calls</MenuCheckboxItem>
              <MenuCheckboxItem value="gas">Gas used</MenuCheckboxItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuRadioGroup defaultValue="Base">
              <MenuGroupLabel>Chain</MenuGroupLabel>
              {CHAINS.map((chain) => (
                <MenuRadioItem key={chain} value={chain}>
                  <Icon icon={ChainsIcon} />
                  {chain}
                </MenuRadioItem>
              ))}
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
      </Preview>
      <Preview label="Context menu">
        <ContextMenu onAction={run}>
          <ContextMenuTrigger
            tabIndex={0}
            className="grid h-36 w-[min(480px,100%)] cursor-context-menu place-items-center rounded-2xl text-[13px] text-fg-3 shadow-[inset_0_0_0_0.75px_var(--line-2)] outline-none focus-visible:focus-ring data-open:shadow-[inset_0_0_0_0.75px_var(--line-3)]"
          >
            Right-click research-agent, or focus and press Shift+F10
          </ContextMenuTrigger>
          <MenuContent>
            <SessionMenuItems />
          </MenuContent>
        </ContextMenu>
      </Preview>
    </div>
  )
}
