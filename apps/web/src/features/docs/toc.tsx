import { cn } from "@namera-ai/ui/lib/cn"
import { AnchorProvider, type TableOfContents, TOCItem, useActiveAnchors } from "fumadocs-core/toc"

/** "On this page": the page's headings, the one in view highlighted as you scroll. */
export function Toc({ toc }: { readonly toc: TableOfContents }) {
  if (toc.length === 0) return null
  return (
    <AnchorProvider toc={toc} single>
      <nav aria-label="On this page" className="grid grid-cols-[minmax(0,1fr)] gap-3">
        <span className="font-mono text-label text-fg-4 uppercase">On this page</span>
        <TocItems toc={toc} />
      </nav>
    </AnchorProvider>
  )
}

function TocItems({ toc }: { readonly toc: TableOfContents }) {
  const active = useActiveAnchors()
  return (
    <ul className="m-0 grid grid-cols-[minmax(0,1fr)] list-none gap-0.5 border-l border-line-1 p-0">
      {toc.map((entry) => (
        <li key={entry.url}>
          <TOCItem
            href={entry.url}
            className={cn(
              "-ml-px block border-l py-1 text-[13px] leading-snug break-words text-fg-3 transition-colors [overflow-wrap:anywhere] hover:text-fg-1",
              entry.depth <= 2 ? "pl-3" : "pl-6",
              active.includes(entry.url.slice(1)) ? "border-fg-1 text-fg-1" : "border-transparent"
            )}
          >
            {entry.title}
          </TOCItem>
        </li>
      ))}
    </ul>
  )
}
