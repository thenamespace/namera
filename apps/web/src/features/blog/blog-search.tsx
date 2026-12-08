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
import type { PostSummary } from "../../lib/blog.ts"
import { timeAgo } from "./format.ts"

/** Search the blog's posts by title, description and category; newest first. */
export function BlogSearch(
  { open, onOpenChange, posts }: {
    readonly open: boolean
    readonly onOpenChange: (open: boolean) => void
    readonly posts: ReadonlyArray<PostSummary>
  }
) {
  const navigate = useNavigate()
  const [query, setQuery] = useState("")
  const needle = query.trim().toLowerCase()
  const results = needle === "" ?
    posts :
    posts.filter((post) =>
      [post.title, post.description ?? "", post.category].some((text) => text.toLowerCase().includes(needle))
    )
  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search the blog">
      <Command
        filter={false}
        query={query}
        onQueryChange={setQuery}
        onAction={(url) => {
          onOpenChange(false)
          void navigate({ to: url })
        }}
      >
        <CommandInput aria-label="Search the blog" placeholder="Search the blog…" />
        <CommandEmpty>No posts match.</CommandEmpty>
        <CommandList>
          {results.map((post) => (
            <CommandItem key={post.url} value={post.url} label={post.title}>
              <Icon icon={ArrowUpRightIcon} size={14} className="text-fg-3" />
              <CommandItemText>{post.title}</CommandItemText>
              <span className="ml-auto shrink-0 text-[12.5px] text-fg-3 tabular-nums">{timeAgo(post.date)}</span>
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
