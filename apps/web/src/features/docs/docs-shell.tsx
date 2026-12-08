import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import type * as PageTree from "fumadocs-core/page-tree"
import { DocsLayout } from "fumadocs-ui/layouts/spacious"
import { RootProvider } from "fumadocs-ui/provider/base"
import { lazy, type ReactNode, useMemo } from "react"
import { site } from "../../lib/site.ts"
import { packageTabs } from "./packages.tsx"
import { SectionLinks } from "./section-links.tsx"

const SearchDialog = lazy(() => import("./docs-search.tsx"))
const search = { SearchDialog } as const

/**
 * The docs frame: Fumadocs' spacious layout, as on ENSForge. The sidebar holds the name, the package switcher, search,
 * the Guides and API reference links, then the package's pages; the page sits in an inset panel. The site is dark
 * only, so there is no theme switch.
 */
export function DocsShell({ tree, children }: { readonly tree: PageTree.Root; readonly children: ReactNode }) {
  const tabs = useMemo(() => packageTabs(tree), [tree])
  return (
    <RootProvider theme={{ enabled: false }} search={search}>
      <DocsLayout
        tree={tree}
        tabs={tabs}
        nav={{
          title: (
            <span className="flex items-baseline gap-2">
              <Wordmark size={17} />
              <span className="text-[15px] font-medium text-fd-muted-foreground">Docs</span>
            </span>
          ),
          url: "/docs/sdk"
        }}
        links={[{ type: "custom", children: <SectionLinks tree={tree} /> }]}
        githubUrl={site.github}
        themeSwitch={{ enabled: false }}
      >
        {children}
      </DocsLayout>
    </RootProvider>
  )
}
