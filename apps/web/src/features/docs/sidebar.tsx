import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@namera-ai/ui/components/ui/menu"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ChainsIcon, ChevronUpDownIcon, CodeIcon, GuideIcon, SdkIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { Link, useLocation, useNavigate } from "@tanstack/react-router"
import type * as PageTree from "fumadocs-core/page-tree"
import type { ReactNode } from "react"

/* The docs navigation, laid out like ENSForge's: the site's name, a package switcher, Guides and API reference tabs,
   then the current tab's pages in groups. Packages and tabs come from the URL: a package's guides live under
   `/docs/<package>`, its reference under `/docs/reference/<package>`. Groups come from the separators in each
   folder's meta.json. */

interface Package {
  readonly slug: string
  readonly name: string
  readonly detail: string
  readonly icon: typeof SdkIcon
}

/** The packages the docs cover, in switcher order. A new package (a policies package, say) is one more entry. */
const PACKAGES: ReadonlyArray<Package> = [
  { slug: "sdk", name: "SDK", detail: "@namera-ai/sdk", icon: SdkIcon },
  { slug: "contracts", name: "Contracts", detail: "Solidity, on chain", icon: ChainsIcon }
]

type Tab = "guides" | "reference"

/** Which package and tab a docs URL belongs to. The docs landing page counts as the SDK's guides. */
export function placeOf(pathname: string): { readonly pkg: Package; readonly tab: Tab } {
  const parts = pathname.split("/").filter(Boolean)
  const tab: Tab = parts[1] === "reference" ? "reference" : "guides"
  const slug = tab === "reference" ? parts[2] : parts[1]
  return { pkg: PACKAGES.find((pkg) => pkg.slug === slug) ?? PACKAGES[0]!, tab }
}

/** Every page URL in a subtree. */
function urlsIn(node: PageTree.Node): ReadonlyArray<string> {
  if (node.type === "page") return [node.url]
  if (node.type === "folder") {
    return [...(node.index === undefined ? [] : [node.index.url]), ...node.children.flatMap(urlsIn)]
  }
  return []
}

/** The folder whose pages all live under `prefix`, searched depth-first. */
function folderAt(nodes: ReadonlyArray<PageTree.Node>, prefix: string): PageTree.Folder | undefined {
  for (const node of nodes) {
    if (node.type !== "folder") continue
    const urls = urlsIn(node)
    if (urls.length > 0 && urls.every((url) => url === prefix || url.startsWith(`${prefix}/`))) return node
    const inner = folderAt(node.children, prefix)
    if (inner !== undefined) return inner
  }
  return undefined
}

const prefixOf = (pkg: Package, tab: Tab) => (tab === "reference" ? `/docs/reference/${pkg.slug}` : `/docs/${pkg.slug}`)

/** Where a package's tab opens: its index page, or its first page. */
const hrefOf = (tree: PageTree.Root, pkg: Package, tab: Tab) => {
  const folder = folderAt(tree.children, prefixOf(pkg, tab))
  return folder === undefined ? prefixOf(pkg, tab) : (folder.index?.url ?? urlsIn(folder)[0] ?? prefixOf(pkg, tab))
}

export function DocsSidebar({ tree, onNavigate }: { readonly tree: PageTree.Root; readonly onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { pkg, tab } = placeOf(pathname)
  const folder = folderAt(tree.children, prefixOf(pkg, tab))
  return (
    <nav aria-label="Docs" className="grid content-start gap-5">
      <Link to="/" aria-label="Namera home" className="flex items-center gap-2 px-2 pt-1 text-fg-1 no-underline">
        <Wordmark size={17} />
        <span className="text-[15px] font-medium text-fg-3">Docs</span>
      </Link>
      <Menu>
        <MenuTrigger className="flex w-full cursor-pointer items-center gap-3 rounded-xl border-0 bg-ink-2 px-3 py-2.5 text-left shadow-[inset_0_0_0_1px_var(--line-2)] transition-colors hover:bg-ink-3 focus-visible:focus-ring">
          <Icon icon={pkg.icon} size={16} className="text-fg-2" />
          <span className="grid">
            <span className="text-[14px] font-medium text-fg-1">{pkg.name}</span>
            <span className="font-mono text-[11px] text-fg-4">{pkg.detail}</span>
          </span>
          <Icon icon={ChevronUpDownIcon} size={14} className="ml-auto text-fg-3" />
        </MenuTrigger>
        <MenuContent className="w-(--anchor-width)">
          {PACKAGES.map((option) => (
            <MenuItem
              key={option.slug}
              onClick={() => {
                onNavigate?.()
                void navigate({ to: hrefOf(tree, option, tab) })
              }}
            >
              <Icon icon={option.icon} size={15} />
              <span className="grid">
                <span>{option.name}</span>
                <span className="font-mono text-[11px] text-fg-4">{option.detail}</span>
              </span>
            </MenuItem>
          ))}
        </MenuContent>
      </Menu>
      <div className="grid gap-px border-b border-line-1 pb-4">
        <TabLink
          href={hrefOf(tree, pkg, "guides")}
          icon={GuideIcon}
          active={tab === "guides"}
          onNavigate={onNavigate}
        >
          Guides
        </TabLink>
        <TabLink
          href={hrefOf(tree, pkg, "reference")}
          icon={CodeIcon}
          active={tab === "reference"}
          onNavigate={onNavigate}
        >
          API reference
        </TabLink>
      </div>
      {folder !== undefined && <Groups nodes={folder.children} index={folder.index} onNavigate={onNavigate} />}
    </nav>
  )
}

function TabLink(
  { active, children, href, icon, onNavigate }: {
    readonly active: boolean
    readonly children: ReactNode
    readonly href: string
    readonly icon: typeof GuideIcon
    readonly onNavigate?: (() => void) | undefined
  }
) {
  return (
    <Link
      to={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] no-underline transition-colors duration-(--duration-fast)",
        active ? "bg-ink-3 text-fg-1" : "text-fg-2 hover:text-fg-1"
      )}
    >
      <Icon icon={icon} size={15} className={active ? "text-fg-1" : "text-fg-3"} />
      {children}
    </Link>
  )
}

const item =
  "block rounded-lg px-2.5 py-1.5 font-sans text-[14px] leading-snug text-fg-2 no-underline transition-colors duration-(--duration-fast) hover:text-fg-1"

interface Group {
  readonly label: ReactNode
  readonly pages: Array<PageTree.Item>
}

/** Splits a folder's nodes into groups at each separator; a nested folder becomes a group of its own. */
function collect(nodes: ReadonlyArray<PageTree.Node>, groups: Array<Group>) {
  for (const node of nodes) {
    if (node.type === "separator") groups.push({ label: node.name, pages: [] })
    else if (node.type === "page") groups.at(-1)?.pages.push(node)
    else {
      groups.push({ label: node.name, pages: node.index === undefined ? [] : [node.index] })
      collect(node.children, groups)
    }
  }
}

function Groups(
  { nodes, index, onNavigate }: {
    readonly nodes: ReadonlyArray<PageTree.Node>
    readonly index: PageTree.Item | undefined
    readonly onNavigate?: (() => void) | undefined
  }
) {
  const { pathname } = useLocation()
  // The index page leads, unless meta.json places it in a group itself.
  const listed = index !== undefined && nodes.some((node) => node.type === "page" && node.url === index.url)
  const groups: Array<Group> = [{ label: undefined, pages: index === undefined || listed ? [] : [index] }]
  collect(nodes, groups)
  return (
    <div className="grid gap-6">
      {groups.map((group, i) =>
        group.pages.length === 0 ? null : (
          // Labels can be elements, so the position is the stable key.
          // oxlint-disable-next-line react/no-array-index-key
          <div key={i} className="grid gap-px">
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
        )
      )}
    </div>
  )
}
