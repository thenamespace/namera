import { Sheet, SheetContent, SheetTitle } from "@namera-ai/ui/components/ui/drawer"
import type * as PageTree from "fumadocs-core/page-tree"
import { DocsSidebar } from "./sidebar.tsx"

/** The docs navigation in a left sheet, for small screens; loaded on first open. */
export function DocsMenuSheet(
  { tree, open, onOpenChange }: {
    readonly tree: PageTree.Root
    readonly open: boolean
    readonly onOpenChange: (open: boolean) => void
  }
) {
  return (
    <Sheet side="left" open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-72 overflow-y-auto px-3 pt-14 pb-8">
        <SheetTitle className="sr-only">Docs</SheetTitle>
        <DocsSidebar tree={tree} onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  )
}
