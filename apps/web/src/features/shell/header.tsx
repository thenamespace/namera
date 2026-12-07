import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { MenuIcon, SearchIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { site } from "../../lib/site.ts"
import { GitHubMark } from "./github-mark.tsx"
import { MainNav } from "./main-nav.tsx"

// The search dialog and its index engine load on first use (⌘K or the search button), not with the page.
const loadSearch = () => import("./search.tsx")
const Search = lazy(() => loadSearch().then((module) => ({ default: module.Search })))

const MobileNavSheet = lazy(() => import("./mobile-nav.tsx").then((module) => ({ default: module.MobileNavSheet })))

/** Opens search on ⌘K / Ctrl+K. */
function useSearchShortcut(open: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        open()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])
}

/** Transparent over the top of the page, then opaque black with a 1px edge once the page scrolls. */
function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])
  return scrolled
}

export function Header() {
  const scrolled = useScrolled()
  const [search, setSearch] = useState(false)
  // Mounted once opened, so the dialog can animate closed and reopen instantly.
  const [searchMounted, setSearchMounted] = useState(false)
  const openSearch = useCallback(() => {
    setSearchMounted(true)
    setSearch(true)
  }, [])
  useSearchShortcut(openSearch)
  const [menu, setMenu] = useState(false)
  const [menuMounted, setMenuMounted] = useState(false)
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color] duration-(--duration-base)",
        scrolled ? "border-line-1 bg-ink-0" : "border-transparent bg-transparent"
      )}
    >
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-2 px-5 sm:px-8">
        <Link to="/" aria-label="Namera home" className="flex items-center text-fg-1">
          <Wordmark size={18} />
        </Link>
        {/* Centred on the page, whatever sits either side. */}
        <div className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <MainNav />
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Search docs"
            aria-keyshortcuts="Meta+K Control+K"
            onClick={openSearch}
            onPointerEnter={() => void loadSearch()}
            className="flex h-8 cursor-pointer items-center gap-2 rounded-full px-2.5 font-sans text-[13px] text-fg-2 transition-colors duration-(--duration-fast) hover:bg-ink-3 hover:text-fg-1 focus-visible:focus-ring"
          >
            <Icon icon={SearchIcon} size={15} />
            <kbd className="hidden rounded-md bg-ink-3 px-1.5 font-sans text-[11px] text-fg-3 lg:inline">⌘K</kbd>
          </button>
          <a
            href={site.github}
            aria-label="Namera on GitHub"
            className="hidden size-8 place-items-center rounded-xl text-fg-2 transition-colors hover:bg-ink-3 hover:text-fg-1 focus-visible:focus-ring sm:grid"
          >
            <GitHubMark className="size-4" />
          </a>
          <Link
            to="/docs/$"
            params={{ _splat: "quickstart" }}
            className="ms-1 hidden h-9 items-center rounded-full bg-[#1a1b1e] px-4 font-sans text-[14px] font-medium text-fg-1 no-underline shadow-[inset_0_0_0_1px_var(--line-2)] transition-colors duration-(--duration-fast) hover:bg-[#222327] focus-visible:focus-ring sm:inline-flex"
          >
            Get started
          </Link>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Open menu"
            className="md:hidden"
            onClick={() => {
              setMenuMounted(true)
              setMenu(true)
            }}
          >
            <Icon icon={MenuIcon} />
          </Button>
        </div>
      </div>
      {menuMounted && (
        <Suspense fallback={null}>
          <MobileNavSheet open={menu} onOpenChange={setMenu} />
        </Suspense>
      )}
      {searchMounted && (
        <Suspense fallback={null}>
          <Search open={search} onOpenChange={setSearch} />
        </Suspense>
      )}
    </header>
  )
}
