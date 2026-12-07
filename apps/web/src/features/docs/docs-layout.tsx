import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { MenuIcon, SearchIcon } from "@namera-ai/ui/icons/set"
import { Link } from "@tanstack/react-router"
import type * as PageTree from "fumadocs-core/page-tree"
import { lazy, type ReactNode, Suspense, useState } from "react"
import { site } from "../../lib/site.ts"
import { GitHubMark } from "../shell/github-mark.tsx"
import { useSearch } from "../shell/use-search.tsx"
import { DocsSidebar } from "./sidebar.tsx"

const DocsMenuSheet = lazy(() => import("./docs-menu-sheet.tsx").then((module) => ({ default: module.DocsMenuSheet })))

/**
 * The docs frame, laid out like ENSForge's: a full-height sidebar on the left, and the page in an inset panel with a
 * top bar (search in the middle, GitHub on the right). Below `lg` the sidebar moves into a sheet. The site header
 * isn't shown on docs pages.
 */
export function DocsLayout(
  { tree, aside, children }: { readonly tree: PageTree.Root; readonly aside?: ReactNode; readonly children: ReactNode }
) {
  const search = useSearch()
  const [menu, setMenu] = useState(false)
  const [menuMounted, setMenuMounted] = useState(false)
  return (
    <div className="min-h-dvh bg-ink-1 lg:grid lg:grid-cols-[288px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto overscroll-contain px-3 pt-5 pb-10 lg:block">
        <DocsSidebar tree={tree} />
      </aside>
      <div className="lg:py-2.5 lg:pr-2.5">
        {/* The page scrolls the document, as Fumadocs expects; the sidebar stays put beside it. */}
        <div className="min-h-dvh bg-ink-0 lg:min-h-[calc(100dvh-20px)] lg:rounded-[18px] lg:shadow-[0_0_0_1px_var(--line-1)]">
          <div className="sticky top-0 z-20 grid h-16 grid-cols-[1fr_auto_1fr] items-center gap-3 bg-ink-0 px-4 lg:rounded-t-[18px] max-lg:border-b max-lg:border-line-1 lg:px-6">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Open docs menu"
                className="lg:hidden"
                onClick={() => {
                  setMenuMounted(true)
                  setMenu(true)
                }}
              >
                <Icon icon={MenuIcon} />
              </Button>
              <Link to="/" aria-label="Namera home" className="text-fg-1 lg:hidden">
                <Wordmark size={16} />
              </Link>
            </div>
            <button
              type="button"
              onClick={search.open}
              onPointerEnter={search.prefetch}
              aria-keyshortcuts="Meta+K Control+K"
              className="flex h-9 w-[min(440px,48vw)] cursor-pointer items-center gap-2.5 rounded-xl bg-ink-2 px-3 text-left font-sans text-[13.5px] text-fg-3 shadow-[inset_0_0_0_1px_var(--line-2)] transition-colors hover:bg-ink-3 hover:text-fg-2 focus-visible:focus-ring max-sm:w-9 max-sm:justify-center max-sm:px-0"
            >
              <Icon icon={SearchIcon} size={15} />
              <span className="max-sm:sr-only">Search docs</span>
              <kbd className="ml-auto rounded-md bg-ink-4 px-1.5 font-sans text-[11px] text-fg-3 max-sm:hidden">⌘K</kbd>
            </button>
            <div className="flex justify-end">
              <a
                href={site.github}
                aria-label="Namera on GitHub"
                className="grid size-9 place-items-center rounded-xl text-fg-2 transition-colors hover:bg-ink-3 hover:text-fg-1 focus-visible:focus-ring"
              >
                <GitHubMark className="size-4" />
              </a>
            </div>
          </div>
          <div className="mx-auto grid max-w-[1120px] gap-12 px-5 sm:px-8 xl:grid-cols-[minmax(0,1fr)_220px]">
            <div className="min-w-0 pt-6 pb-16">{children}</div>
            {aside !== undefined && <aside className="sticky top-16 hidden h-fit min-w-0 py-10 xl:block">{aside}
            </aside>}
          </div>
        </div>
      </div>
      {menuMounted && (
        <Suspense fallback={null}>
          <DocsMenuSheet tree={tree} open={menu} onOpenChange={setMenu} />
        </Suspense>
      )}
      {search.dialog}
    </div>
  )
}
