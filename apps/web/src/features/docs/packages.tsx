import { Icon } from "@namera-ai/ui/icons/icon"
import { ChainsIcon, SdkIcon } from "@namera-ai/ui/icons/set"
import type * as PageTree from "fumadocs-core/page-tree"
import type { LayoutTab } from "fumadocs-ui/layouts/shared"

/* The packages the docs cover. A package's guides live under `/docs/<slug>`, its reference under
   `/docs/reference/<slug>`; each is a root folder, so the sidebar shows one at a time. */

export interface DocsPackage {
  readonly slug: string
  readonly name: string
  readonly icon: typeof SdkIcon
}

/** In switcher order. A new package (a policies package, say) is one more entry. */
export const PACKAGES: ReadonlyArray<DocsPackage> = [
  { slug: "sdk", name: "SDK", icon: SdkIcon },
  { slug: "contracts", name: "Contracts", icon: ChainsIcon }
]

/** The package a docs URL belongs to, and whether it is in the API reference. */
export function placeOf(pathname: string): { readonly pkg: DocsPackage | undefined; readonly reference: boolean } {
  const parts = pathname.split("/").filter(Boolean)
  const reference = parts[1] === "reference"
  const slug = reference ? parts[2] : parts[1]
  return { pkg: PACKAGES.find((pkg) => pkg.slug === slug), reference }
}

function urlsIn(node: PageTree.Node): Array<string> {
  if (node.type === "page") return [node.url]
  if (node.type !== "folder") return []
  return [...(node.index === undefined ? [] : [node.index.url]), ...node.children.flatMap(urlsIn)]
}

/** Where a section opens: the page at `prefix`, or else the first page under it. */
export function firstPageUnder(tree: PageTree.Root, prefix: string): string {
  const urls = tree.children.flatMap(urlsIn)
  return urls.find((url) => url === prefix) ?? urls.find((url) => url.startsWith(`${prefix}/`)) ?? prefix
}

/**
 * The package switcher's options. Each package is active on its guides and on its reference, so the switcher keeps
 * its place when the reader moves between the two; the docs landing counts as the SDK's.
 */
export function packageTabs(tree: PageTree.Root): Array<LayoutTab> {
  const urls = tree.children.flatMap(urlsIn)
  return PACKAGES.map((pkg) => ({
    title: pkg.name,
    url: `/docs/${pkg.slug}`,
    icon: <Icon icon={pkg.icon} size={16} />,
    urls: new Set([
      ...(pkg.slug === "sdk" ? ["/docs"] : []),
      ...urls.filter((url) =>
        [`/docs/${pkg.slug}`, `/docs/reference/${pkg.slug}`].some((prefix) =>
          url === prefix || url.startsWith(`${prefix}/`)
        )
      )
    ])
  }))
}
