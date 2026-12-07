import { lazy, type ReactNode, Suspense, useCallback, useEffect, useState } from "react"

// The search dialog and its index engine load on first use (⌘K or a search button), not with the page.
const loadSearch = () => import("./search.tsx")
const Search = lazy(() => loadSearch().then((module) => ({ default: module.Search })))

export interface SearchControls {
  /** Opens the dialog. */
  readonly open: () => void
  /** Starts loading the dialog, for a pointer resting on a search button. */
  readonly prefetch: () => void
  /** The dialog, to render once: nothing until search is first opened. */
  readonly dialog: ReactNode
}

/** Site search: ⌘K / Ctrl+K opens it, and the returned `open` does too. */
export function useSearch(): SearchControls {
  const [open, setOpen] = useState(false)
  // Mounted once opened, so the dialog can animate closed and reopen instantly.
  const [mounted, setMounted] = useState(false)
  const show = useCallback(() => {
    setMounted(true)
    setOpen(true)
  }, [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        show()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [show])
  const prefetch = useCallback(() => void loadSearch(), [])
  const dialog = mounted && (
    <Suspense fallback={null}>
      <Search open={open} onOpenChange={setOpen} />
    </Suspense>
  )
  return { open: show, prefetch, dialog }
}
