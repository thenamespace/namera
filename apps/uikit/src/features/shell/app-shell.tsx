import { Stage } from "@namera-ai/ui/three/stage"
import { type ReactNode, useState } from "react"
import { MobileBar } from "./mobile-bar.tsx"
import { Search } from "./search.tsx"
import { Sidebar } from "./sidebar.tsx"

export function AppShell({ children }: { readonly children: ReactNode }) {
  const [search, setSearch] = useState(false)
  const openSearch = () => setSearch(true)
  return (
    <div className="flex min-h-dvh">
      <Sidebar onSearch={openSearch} />
      <div className="min-w-0 flex-1">
        <MobileBar onSearch={openSearch} />
        <main>{children}</main>
      </div>
      <Search open={search} onOpenChange={setSearch} />
      <Stage />
    </div>
  )
}
