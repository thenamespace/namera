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
import { useNavigate } from "@tanstack/react-router"
import { useStaticSearch } from "fumadocs-core/search/client"
import type { ReactNode } from "react"

export interface SearchProps {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
}

const kindLabel = { page: "Page", heading: "Section", text: "Text" } as const

/**
 * ⌘K over the docs. Fumadocs' static index (`/api/search`, prerendered) is downloaded on first search and queried in
 * the browser; the palette shows its results as they are, without filtering them again.
 */
export function Search({ open, onOpenChange }: SearchProps) {
  const navigate = useNavigate()
  const { search, onSearchChange, isLoading, data, error } = useStaticSearch({ from: "/api/search" })
  const results = (data?.items ?? []).filter((item) => !("type" in item && item.type === "table"))
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search the docs">
      <Command
        filter={false}
        query={search}
        onQueryChange={onSearchChange}
        status={error !== undefined ? "error" : isLoading ? "loading" : "idle"}
        onAction={(url) => {
          onOpenChange(false)
          void navigate({ href: url })
        }}
      >
        <CommandInput aria-label="Search the docs" placeholder="Search the docs…" />
        <CommandEmpty>{search === "" ? "Type to search guides, concepts and the API." : "No results."}</CommandEmpty>
        <CommandList>
          {results.map((item) =>
            "url" in item
              ? (
                <CommandItem key={item.id} value={item.url} label={plain(item.content)}>
                  <span className="w-14 shrink-0 font-mono text-[10.5px] text-fg-4 uppercase">
                    {kindLabel[item.type]}
                  </span>
                  <CommandItemText>{plain(item.content)}</CommandItemText>
                </CommandItem>
              )
              : null
          )}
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

// Results carry their content as a string; headings may include inline Markdown markers.
const plain = (content: ReactNode): string => (typeof content === "string" ? content.replace(/[`*_]/g, "") : "")
