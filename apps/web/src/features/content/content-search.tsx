import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandFooter,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList
} from "@namera-ai/ui/components/ui/command"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowUpRightIcon } from "@namera-ai/ui/icons/set"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"

/** One page a listing's search can find. */
export interface SearchEntry {
  readonly url: string
  readonly title: string
  /** Shown on the right of the result, such as its category. */
  readonly meta: string
  /** More text the query matches, such as a summary or a builder's name. */
  readonly keywords: ReadonlyArray<string>
}

/** Search one listing's pages (the ecosystem, the policies) by title and keywords, in a command dialog. */
export function ContentSearch(
  { entries, label, onOpenChange, open, placeholder }: {
    readonly open: boolean
    readonly onOpenChange: (open: boolean) => void
    readonly entries: ReadonlyArray<SearchEntry>
    /** What the dialog searches, for its accessible name: "Search the ecosystem". */
    readonly label: string
    readonly placeholder: string
  }
) {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const needle = query.trim().toLowerCase()
  const results = needle === "" ?
    entries :
    entries.filter((entry) =>
      [entry.title, entry.meta, ...entry.keywords].some((text) => text.toLowerCase().includes(needle))
    )
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title={label}>
      <Command
        filter={false}
        query={query}
        onQueryChange={setQuery}
        onAction={(url) => {
          onOpenChange(false)
          void navigate({ to: url })
        }}
      >
        <CommandInput aria-label={label} placeholder={placeholder} />
        <CommandEmpty>Nothing matches.</CommandEmpty>
        <CommandList>
          {results.map((entry) => (
            <CommandItem key={entry.url} value={entry.url} label={entry.title}>
              <Icon icon={ArrowUpRightIcon} size={14} className="text-fg-3" />
              <CommandItemText>{entry.title}</CommandItemText>
              <span className="ml-auto shrink-0 text-[12.5px] text-fg-3">{entry.meta}</span>
            </CommandItem>
          ))}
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
