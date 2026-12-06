import { Stage } from "@namera-ai/ui/three/stage"
import type { ReactNode } from "react"
import { Sidebar } from "./sidebar.tsx"

export function AppShell({ children }: { readonly children: ReactNode }) {
  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <main className="min-w-0 flex-1">{children}</main>
      <Stage />
    </div>
  )
}
