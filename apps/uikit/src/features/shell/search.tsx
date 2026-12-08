import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList
} from "@namera-ai/ui/components/ui/command"
import { useNavigate } from "@tanstack/react-router"
import { demosIn, sectionById, sections } from "../catalog/catalog.ts"

export interface SearchProps {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

/** ⌘K: every page of the kit, filtered as you type. Values are "<section>/<slug>". */
export function Search({ open, onOpenChange }: SearchProps) {
  const navigate = useNavigate()
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search the UI kit">
      <Command
        onAction={(value) => {
          const [section = "", slug = ""] = value.split("/")
          onOpenChange(false)
          if (sectionById(section)?.single === true) void navigate({ to: "/$section", params: { section } })
          else void navigate({ to: "/$section/$slug", params: { section, slug } })
        }}
      >
        <CommandInput aria-label="Search pages" placeholder="Search the kit…" />
        <CommandEmpty>Nothing by that name.</CommandEmpty>
        <CommandList>
          {sections.map((section) => {
            const items = demosIn(section.id)
            if (items.length === 0) return null
            return (
              <CommandGroup key={section.id}>
                <CommandGroupLabel>{section.title}</CommandGroupLabel>
                {items.map((demo) => (
                  <CommandItem key={demo.slug} value={`${demo.section}/${demo.slug}`} keywords={[demo.title]}>
                    <CommandItemText>{demo.title}</CommandItemText>
                  </CommandItem>
                ))}
              </CommandGroup>
            )
          })}
        </CommandList>
        <CommandFooter>
          <CommandHint keys={["↑", "↓"]}>move</CommandHint>
          <CommandHint keys={["↵"]}>open</CommandHint>
          <CommandHint keys={["esc"]}>close</CommandHint>
        </CommandFooter>
      </Command>
    </CommandDialog>
  )
}
