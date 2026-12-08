import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon } from "@namera-ai/ui/icons/set"
import { useLocation } from "@tanstack/react-router"
import { useStaticSearch } from "fumadocs-core/search/client"
import { useOnChange } from "fumadocs-core/utils/use-on-change"
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
  TagsList,
  TagsListItem
} from "fumadocs-ui/components/dialog/search"
import { useEffect, useState } from "react"
import { track } from "../../lib/analytics/client.ts"
import { PACKAGES, placeOf } from "./packages.tsx"

/**
 * ⌘K over the docs, as on ENSForge: scoped to the package being read (the reader can widen it to every package), and
 * to the guides unless the reader ticks API reference, so the generated pages don't crowd everyday results. The index
 * is static (`/api/search`, prerendered) and searched in the browser; each page is tagged with its package and kind.
 */
export default function DocsSearchDialog(props: SharedProps) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { pkg: current, reference } = placeOf(pathname)
  const [tag, setTag] = useState(current?.slug)
  useOnChange(current?.slug, setTag)
  const [kind, setKind] = useState<"guides" | "reference">(reference ? "reference" : "guides")
  const search = useStaticSearch({ from: "/api/search", tag: tag === undefined ? [kind] : [tag, kind] })
  const query = search.search.trim()
  useEffect(() => {
    if (props.open) track("docs_search_opened", {})
  }, [props.open])
  // A query counts once the reader pauses typing.
  useEffect(() => {
    if (query.length < 2) return
    const timer = setTimeout(() => track("docs_search_performed", { query, query_length: query.length }), 800)
    return () => clearTimeout(timer)
  }, [query])

  return (
    <SearchDialog
      {...search}
      {...props}
      onSelect={(item) => {
        if ("url" in item) track("docs_search_result_clicked", { result_url: item.url, query_length: query.length })
      }}
    >
      <SearchDialogOverlay />
      {/* The footer sits inside the content so it is portaled with the popup. */}
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
        <SearchDialogFooter className="flex flex-row items-center justify-between gap-3">
          <TagsList {...(tag === undefined ? {} : { tag })} onTagChange={setTag} allowClear>
            {PACKAGES.map((pkg) => <TagsListItem key={pkg.slug} value={pkg.slug}>{pkg.name}</TagsListItem>)}
          </TagsList>
          <label className="ml-auto flex shrink-0 cursor-pointer items-center gap-2 text-sm text-fd-muted-foreground select-none hover:text-fd-foreground">
            <input
              type="checkbox"
              checked={kind === "reference"}
              onChange={(event) => setKind(event.target.checked ? "reference" : "guides")}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className="grid size-4 place-items-center rounded-[4px] border border-fd-border bg-fd-background text-fd-primary-foreground transition-colors peer-checked:border-fd-primary peer-checked:bg-fd-primary peer-focus-visible:ring-2 peer-focus-visible:ring-fd-ring"
            >
              {kind === "reference" && <Icon icon={CheckIcon} size={12} />}
            </span>
            API reference
          </label>
        </SearchDialogFooter>
      </SearchDialogContent>
    </SearchDialog>
  )
}
