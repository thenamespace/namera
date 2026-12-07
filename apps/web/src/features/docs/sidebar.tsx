import { cn } from "@namera-ai/ui/lib/cn"
import { Link, useLocation } from "@tanstack/react-router"
import type * as PageTree from "fumadocs-core/page-tree"
import type { ReactNode } from "react"

/* The docs navigation, drawn from Fumadocs' page tree. The docs are split into sections (root folders: SDK,
   Contracts, API reference); the sidebar shows a switcher between them, then the current section's pages, grouped by
   the separators in its meta.json ("---Getting started---"). Folders inside a section become groups too. */

const item =
  "block rounded-lg px-2.5 py-1.5 font-sans text-[13.5px] leading-snug text-fg-3 transition-colors duration-(--duration-fast) hover:text-fg-1"

type Section = PageTree.Folder & { readonly root: true }

const sectionsOf = (tree: PageTree.Root): ReadonlyArray<Section> =>
  tree.children.filter((node): node is Section => node.type === "folder" && node.root === true)

/** Every page URL inside a subtree, for finding which section a page belongs to. */
function urlsIn(node: PageTree.Node): ReadonlyArray<string> {
  if (node.type === "page") return [node.url]
  if (node.type === "folder") {
    return [...(node.index === undefined ? [] : [node.index.url]), ...node.children.flatMap(urlsIn)]
  }
  return []
}

/** The URL a section opens at: its index page, or its first page. */
const sectionHref = (section: Section) => section.index?.url ?? urlsIn(section)[0] ?? "/docs"

/** The section a page belongs to, if any (the docs landing page belongs to none). */
export function currentSection(tree: PageTree.Root, pathname: string): Section | undefined {
  return sectionsOf(tree).find((section) => urlsIn(section).includes(pathname))
}

export function DocsSidebar({ tree, onNavigate }: { readonly tree: PageTree.Root; readonly onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const sections = sectionsOf(tree)
  const current = currentSection(tree, pathname)
  return (
    <nav aria-label="Docs" className="grid gap-7">
      <ul className="m-0 grid list-none gap-px p-0" aria-label="Sections">
        {sections.map((section) => {
          const active = section === current
          return (
            <li key={section.$id ?? String(section.name)}>
              <Link
                to={sectionHref(section)}
                onClick={onNavigate}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "grid rounded-xl px-2.5 py-2 font-sans transition-colors duration-(--duration-fast) hover:bg-ink-2",
                  active && "bg-ink-3 hover:bg-ink-3"
                )}
              >
                <span className={cn("text-[14px] font-medium", active ? "text-fg-1" : "text-fg-2")}>
                  {section.name}
                </span>
                {section.description !== undefined && (
                  <span className="text-[12px] leading-snug text-fg-4">{section.description}</span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
      {current !== undefined && <Groups nodes={current.children} index={current.index} onNavigate={onNavigate} />}
    </nav>
  )
}

interface Group {
  readonly label: ReactNode
  readonly pages: Array<PageTree.Item>
}

/** Splits a section's nodes into groups at each separator or folder. */
function Groups(
  { nodes, index, onNavigate }: {
    readonly nodes: ReadonlyArray<PageTree.Node>
    readonly index: PageTree.Item | undefined
    readonly onNavigate?: (() => void) | undefined
  }
) {
  const { pathname } = useLocation()
  // The index page leads the section, unless meta.json places it in a group itself.
  const listed = index !== undefined && nodes.some((node) => node.type === "page" && node.url === index.url)
  const groups: Array<Group> = [{ label: undefined, pages: index === undefined || listed ? [] : [index] }]
  for (const node of nodes) {
    if (node.type === "separator") groups.push({ label: node.name, pages: [] })
    else if (node.type === "page") groups.at(-1)?.pages.push(node)
    else {
      groups.push({
        label: node.name,
        pages: [
          ...(node.index === undefined ? [] : [node.index]),
          ...node.children.filter((child): child is PageTree.Item => child.type === "page")
        ]
      })
    }
  }
  return (
    <div className="grid gap-6">
      {groups.filter((group) => group.pages.length > 0).map((group, i) => (
        <div key={i === 0 ? "top" : String(group.label)} className="grid gap-px">
          {group.label !== undefined && (
            <span className="px-2.5 pb-1.5 font-mono text-label text-fg-4 uppercase">{group.label}</span>
          )}
          {group.pages.map((page) => (
            <Link
              key={page.url}
              to={page.url}
              onClick={onNavigate}
              aria-current={pathname === page.url ? "page" : undefined}
              className={cn(item, pathname === page.url && "bg-ink-3 text-fg-1")}
            >
              {page.name}
            </Link>
          ))}
        </div>
      ))}
    </div>
  )
}
