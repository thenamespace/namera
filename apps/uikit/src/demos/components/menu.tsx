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
import { CopyIcon, DeleteIcon, EditIcon, MoreIcon, SignOutIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A list of actions for a row or a page, with shortcuts, checks, submenus and destructive items."
}

const PEOPLE = ["Olivia Martin", "Jackson Lee", "Isabella Nguyen", "William Kim"]
const SORTS = ["Name", "Date modified", "Size", "Kind"]

function FileMenuItems() {
  return (
    <>
      <MenuItem value="copy" shortcut="mod+c">
        <MenuItemIcon>
          <Icon icon={CopyIcon} />
        </MenuItemIcon>
        Copy link
        <MenuShortcut />
      </MenuItem>
      <MenuSub>
        <MenuSubTrigger>
          <MenuItemIcon>
            <Icon icon={SignOutIcon} />
          </MenuItemIcon>
          Share with
        </MenuSubTrigger>
        <MenuSubContent>
          {PEOPLE.map((person) => <MenuItem key={person} value={`share:${person}`}>{person}</MenuItem>)}
        </MenuSubContent>
      </MenuSub>
      <MenuItem value="rename">
        <MenuItemIcon>
          <Icon icon={EditIcon} />
        </MenuItemIcon>
        Rename
      </MenuItem>
      <MenuSeparator />
      <MenuItem value="delete" destructive>
        <MenuItemIcon>
          <Icon icon={DeleteIcon} />
        </MenuItemIcon>
        Delete…
      </MenuItem>
    </>
  )
}

const run = (value: string) => void toast(value === "copy" ? "Link copied" : value)

export default function MenuDemo() {
  return (
    <div className="grid gap-16">
      <Toaster />
      <Preview label="Row actions">
        <div className="flex w-[min(480px,100%)] items-center gap-3 rounded-2xl bg-ink-1 px-4 py-3 shadow-[inset_0_0_0_1px_var(--line-2)]">
          <span className="grid flex-1 gap-1">
            <span className="font-sans text-sm font-medium text-fg-1">Quarterly report.pdf</span>
            <span className="text-xs text-fg-3">2.4 MB · Edited 3 days ago</span>
          </span>
          <Menu onAction={run}>
            <MenuIconTrigger aria-label="File actions">
              <Icon icon={MoreIcon} />
            </MenuIconTrigger>
            <MenuContent align="end">
              <FileMenuItems />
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
              <MenuCheckboxItem value="toolbar" defaultChecked>Toolbar</MenuCheckboxItem>
              <MenuCheckboxItem value="sidebar" defaultChecked>Sidebar</MenuCheckboxItem>
              <MenuCheckboxItem value="hidden">Hidden files</MenuCheckboxItem>
            </MenuGroup>
            <MenuSeparator />
            <MenuRadioGroup defaultValue="Name">
              <MenuGroupLabel>Sort by</MenuGroupLabel>
              {SORTS.map((sort) => (
                <MenuRadioItem key={sort} value={sort}>
                  {sort}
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
            className="grid h-36 w-[min(480px,100%)] cursor-context-menu place-items-center rounded-2xl text-[13px] text-fg-3 shadow-[inset_0_0_0_1px_var(--line-2)] outline-none focus-visible:focus-ring data-open:shadow-[inset_0_0_0_1px_var(--line-3)]"
          >
            Right-click here, or focus and press Shift+F10
          </ContextMenuTrigger>
          <MenuContent>
            <FileMenuItems />
          </MenuContent>
        </ContextMenu>
      </Preview>
    </div>
  )
}
