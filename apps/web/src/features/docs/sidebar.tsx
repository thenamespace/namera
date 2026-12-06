import { cn } from "@namera-ai/ui/lib/cn"
import { Link, useLocation } from "@tanstack/react-router"
import type * as PageTree from "fumadocs-core/page-tree"

const item =
  "block rounded-lg px-2.5 py-1.5 font-sans text-[13.5px] leading-snug text-fg-3 transition-colors duration-(--duration-fast) hover:text-fg-1"

/** The docs navigation, drawn from Fumadocs' page tree: folders become groups, pages become links. */
export function DocsSidebar({ tree, onNavigate }: { readonly tree: PageTree.Root; readonly onNavigate?: () => void }) {
  return (
    <nav aria-label="Docs" className="grid gap-6">
      <Nodes nodes={tree.children} onNavigate={onNavigate} />
    </nav>
  )
}

function Nodes(
  { nodes, onNavigate }: {
    readonly nodes: ReadonlyArray<PageTree.Node>
    readonly onNavigate?: (() => void) | undefined
  }
) {
  const { pathname } = useLocation()
  const pages: Array<PageTree.Item> = []
  const groups: Array<React.ReactNode> = []
  for (const node of nodes) {
    if (node.type === "page") pages.push(node)
    else if (node.type === "folder") {
      groups.push(
        <div key={node.$id ?? String(node.name)} className="grid gap-px">
          <span className="px-2.5 pb-1.5 font-mono text-label text-fg-4 uppercase">{node.name}</span>
          {node.index !== undefined && (
            <PageLink page={node.index} active={pathname === node.index.url} onNavigate={onNavigate} />
          )}
          {node.children.filter((child): child is PageTree.Item => child.type === "page").map((page) => (
            <PageLink key={page.url} page={page} active={pathname === page.url} onNavigate={onNavigate} />
          ))}
        </div>
      )
    }
  }
  return (
    <>
      {pages.length > 0 && (
        <div className="grid gap-px">
          {pages.map((page) => (
            <PageLink key={page.url} page={page} active={pathname === page.url} onNavigate={onNavigate} />
          ))}
        </div>
      )}
      {groups}
    </>
  )
}

function PageLink(
  { page, active, onNavigate }: {
    readonly page: PageTree.Item
    readonly active: boolean
    readonly onNavigate?: (() => void) | undefined
  }
) {
  return (
    <Link
      to={page.url}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(item, active && "bg-ink-3 text-fg-1")}
    >
      {page.name}
    </Link>
  )
}
