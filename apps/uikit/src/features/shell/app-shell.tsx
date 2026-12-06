import { lazy, type ReactNode, Suspense, useState } from "react"
import { MobileBar } from "./mobile-bar.tsx"
import { Search } from "./search.tsx"
import { Sidebar } from "./sidebar.tsx"

// The shared 3D canvas pulls in three.js; load it after the shell so the first paint doesn't wait for it.
const Stage = lazy(() => import("@namera-ai/ui/three/stage").then((module) => ({ default: module.Stage })))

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
      <Suspense fallback={null}>
        <Stage />
      </Suspense>
    </div>
  )
}
