import { createRootRoute, Link, Outlet } from "@tanstack/react-router"
import { DocPage } from "../features/docs/doc-page.tsx"
import { AppShell } from "../features/shell/app-shell.tsx"

export const Route = createRootRoute({
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
  notFoundComponent: () => (
    <DocPage
      eyebrow="404"
      title={
        <>
          Nothing <em>here</em>.
        </>
      }
      lede="That page isn't part of the kit."
    >
      <Link to="/" className="font-sans text-fg-1 underline decoration-white/35 underline-offset-4">
        Back to the overview
      </Link>
    </DocPage>
  )
})
