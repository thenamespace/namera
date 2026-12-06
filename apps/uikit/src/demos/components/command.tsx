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
  CalendarIcon,
  ChevronLeftIcon,
  DeleteIcon,
  MailIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  UserIcon
} from "@namera-ai/ui/icons/set"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "A command palette: search, groups, nested pages and shortcuts. Opens with ⌘K." }

const THEMES = ["Light", "Dark", "System"]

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
        toast.success(THEMES.includes(value) ? `Theme set to ${value}` : "Command run", { description: value })
        onDone?.()
      }}
    >
      <CommandInput
        aria-label="Command"
        placeholder={page === undefined ? "Type a command or search…" : "Search themes…"}
        {...(page === undefined ? {} : { leading: <CommandCrumb>{page}</CommandCrumb> })}
      />
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandList>
        <CommandPage>
          <CommandGroup>
            <CommandGroupLabel>Suggestions</CommandGroupLabel>
            <CommandItem value="Calendar" keywords={["events", "schedule"]}>
              <CommandItemIcon>
                <Icon icon={CalendarIcon} />
              </CommandItemIcon>
              <CommandItemText />
            </CommandItem>
            <CommandItem value="Search files" keywords={["find", "documents"]}>
              <CommandItemIcon>
                <Icon icon={SearchIcon} />
              </CommandItemIcon>
              <CommandItemText />
            </CommandItem>
            <CommandItem value="Compose email" keywords={["mail", "message"]}>
              <CommandItemIcon>
                <Icon icon={MailIcon} />
              </CommandItemIcon>
              <CommandItemText />
            </CommandItem>
            <CommandItem value="Delete project" keywords={["remove", "trash"]} data-danger="">
              <CommandItemIcon>
                <Icon icon={DeleteIcon} />
              </CommandItemIcon>
              <CommandItemText />
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          <CommandGroup>
            <CommandGroupLabel>Settings</CommandGroupLabel>
            <CommandItem value="New project" shortcut="mod+shift+n">
              <CommandItemIcon>
                <Icon icon={PlusIcon} />
              </CommandItemIcon>
              New project
              <CommandShortcut />
            </CommandItem>
            <CommandItem value="Profile">
              <CommandItemIcon>
                <Icon icon={UserIcon} />
              </CommandItemIcon>
              Profile
            </CommandItem>
            <CommandItem value="theme" label="Change theme" page="Theme">
              <CommandItemIcon>
                <Icon icon={SettingsIcon} />
              </CommandItemIcon>
              Change theme…
            </CommandItem>
            <CommandItem value="Billing" disabled>
              <CommandItemIcon>
                <Icon icon={SettingsIcon} />
              </CommandItemIcon>
              Billing · admins only
            </CommandItem>
          </CommandGroup>
        </CommandPage>
        <CommandPage value="Theme">
          {THEMES.map((theme) => (
            <CommandItem key={theme} value={theme}>
              <CommandItemIcon>
                <Icon icon={SettingsIcon} />
              </CommandItemIcon>
              {theme}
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
        <CommandHint keys={["↵"]}>select</CommandHint>
        <CommandHint keys={["⌫"]}>back</CommandHint>
      </CommandFooter>
    </Command>
  )
}

export default function CommandDemo() {
  const [open, setOpen] = useState(false)
  return (
    <div className="grid gap-16">
      <Toaster />
      <Preview label="Inline">
        <div className="w-[min(640px,100%)]">
          <Palette />
        </div>
      </Preview>
      <Preview label="Dialog · ⌘K">
        <Button kbd="⌘K" onClick={() => setOpen(true)}>Open palette</Button>
        <CommandDialog open={open} onOpenChange={setOpen} title="Command palette">
          <Palette onDone={() => setOpen(false)} />
        </CommandDialog>
      </Preview>
    </div>
  )
}
