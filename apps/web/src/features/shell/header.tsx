import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { MenuIcon, SearchIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { Link } from "@tanstack/react-router"
import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { mainNav, site } from "../../lib/site.ts"
import { GitHubMark } from "./github-mark.tsx"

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

const navLink =
  "rounded-lg px-3 py-1.5 font-sans text-[13.5px] text-fg-2 transition-colors duration-(--duration-fast) hover:text-fg-1"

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
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-5 sm:px-8">
        <Link to="/" aria-label="Namera home" className="mr-4 flex items-center text-fg-1">
          <Wordmark size={18} />
        </Link>
        <nav aria-label="Main" className="hidden items-center md:flex">
          {mainNav.map((item) => (
            <Link key={item.label} {...item.link} className={navLink} activeProps={{ className: "text-fg-1!" }}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={openSearch}
            onPointerEnter={() => void loadSearch()}
            className="hidden h-8 w-52 cursor-pointer items-center gap-2 rounded-xl bg-control px-2.5 text-left font-sans text-[13px] text-fg-3 shadow-[inset_0_0_0_1px_var(--line-2)] transition-colors duration-(--duration-fast) hover:bg-control-hover hover:text-fg-2 focus-visible:focus-ring lg:flex"
          >
            <Icon icon={SearchIcon} size={14} />
            Search docs
            <kbd className="ml-auto rounded-md bg-ink-4 px-1.5 font-sans text-[11px] text-fg-3">⌘K</kbd>
          </button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Search docs"
            className="lg:hidden"
            onClick={openSearch}
            onPointerEnter={() => void loadSearch()}
          >
            <Icon icon={SearchIcon} />
          </Button>
          <a
            href={site.github}
            aria-label="Namera on GitHub"
            className="hidden size-8 place-items-center rounded-xl text-fg-2 transition-colors hover:bg-ink-3 hover:text-fg-1 focus-visible:focus-ring sm:grid"
          >
            <GitHubMark className="size-4" />
          </a>
          <Button
            variant="primary"
            size="sm"
            className="hidden sm:inline-grid"
            render={<Link to="/docs/$" params={{ _splat: "quickstart" }} />}
          >
            Get started
          </Button>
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
