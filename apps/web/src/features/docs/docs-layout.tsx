import { Button } from "@namera-ai/ui/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@namera-ai/ui/components/ui/drawer"
import { Icon } from "@namera-ai/ui/icons/icon"
import { MenuIcon } from "@namera-ai/ui/icons/set"
import type * as PageTree from "fumadocs-core/page-tree"
import { type ReactNode, useState } from "react"
import { DocsSidebar } from "./sidebar.tsx"

/** Sidebar, page, and an aside (the table of contents): three columns on wide screens, one below. */
export function DocsLayout(
  { tree, aside, children }: { readonly tree: PageTree.Root; readonly aside?: ReactNode; readonly children: ReactNode }
) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_200px]">
      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] overflow-y-auto py-10 pr-2 lg:block">
        <DocsSidebar tree={tree} />
      </aside>
      <div className="min-w-0 py-10">
        <Sheet side="left" open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="secondary" size="sm" className="mb-8 lg:hidden" />}>
            <Icon icon={MenuIcon} size={14} />
            Docs menu
          </SheetTrigger>
          <SheetContent className="w-72 overflow-y-auto px-3 pt-14 pb-8">
            <SheetTitle className="sr-only">Docs</SheetTitle>
            <DocsSidebar tree={tree} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        {children}
      </div>
      {aside !== undefined && <aside className="sticky top-16 hidden h-fit py-10 xl:block">{aside}</aside>}
    </div>
  )
}
