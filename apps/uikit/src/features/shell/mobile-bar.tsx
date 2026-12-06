import { Button } from "@namera-ai/ui/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@namera-ai/ui/components/ui/drawer"
import { Icon } from "@namera-ai/ui/icons/icon"
import { MenuIcon, SearchIcon } from "@namera-ai/ui/icons/set"
import { useState } from "react"
import { Brand, SidebarNav } from "./sidebar.tsx"

/** Below the desktop breakpoint: a sticky bar with the navigation in a left sheet and search. */
export function MobileBar({ onSearch }: { readonly onSearch: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-30 flex h-13 items-center gap-2 border-b border-line-1 bg-black/70 px-3 backdrop-blur-md lg:hidden">
      <Sheet side="left" open={open} onOpenChange={setOpen}>
        <SheetTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Open navigation" />}>
          <Icon icon={MenuIcon} />
        </SheetTrigger>
        <SheetContent className="flex w-72 flex-col">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="pt-5 pr-14 pb-2 pl-4">
            <Brand />
          </div>
          <SidebarNav onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <Brand />
      <Button variant="ghost" size="icon-sm" aria-label="Search" onClick={onSearch}>
        <Icon icon={SearchIcon} />
      </Button>
    </header>
  )
}
