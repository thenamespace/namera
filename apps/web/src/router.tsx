import { createRouter } from "@tanstack/react-router"
import { NotFound } from "./features/shell/not-found.tsx"
import { RouteError } from "./features/shell/route-error.tsx"
import { routeTree } from "./routeTree.gen.ts"

export function getRouter() {
  return createRouter({
    routeTree,
    defaultPreload: "intent",
    scrollRestoration: true,
    defaultNotFoundComponent: NotFound,
    defaultErrorComponent: RouteError
  })
}
