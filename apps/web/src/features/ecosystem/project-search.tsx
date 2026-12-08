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

export interface ProjectSummary {
  readonly url: string
  readonly title: string
  readonly tagline: string
  readonly category: string
  readonly chains: ReadonlyArray<string>
}

/** Search the ecosystem's projects by name, tagline, category and chain. */
export function ProjectSearch(
  { open, onOpenChange, projects }: {
    readonly open: boolean
    readonly onOpenChange: (open: boolean) => void
    readonly projects: ReadonlyArray<ProjectSummary>
  }
) {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const needle = query.trim().toLowerCase()
  const results = needle === "" ?
    projects :
    projects.filter((project) =>
      [project.title, project.tagline, project.category, ...project.chains].some((text) =>
        text.toLowerCase().includes(needle)
      )
    )
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search the ecosystem">
      <Command
        filter={false}
        query={query}
        onQueryChange={setQuery}
        onAction={(url) => {
          onOpenChange(false)
          void navigate({ to: url })
        }}
      >
        <CommandInput aria-label="Search the ecosystem" placeholder="Search projects…" />
        <CommandEmpty>No projects match.</CommandEmpty>
        <CommandList>
          {results.map((project) => (
            <CommandItem key={project.url} value={project.url} label={project.title}>
              <Icon icon={ArrowUpRightIcon} size={14} className="text-fg-3" />
              <CommandItemText>{project.title}</CommandItemText>
              <span className="ml-auto shrink-0 text-[12.5px] text-fg-3 capitalize">{project.category}</span>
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
