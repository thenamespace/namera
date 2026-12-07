import { RouterProvider } from "@tanstack/react-router"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { router } from "./router.tsx"
// Vite injects the stylesheet; the import exists for its side effect.
// oxlint-disable-next-line import/no-unassigned-import
import "./styles.css"

// Dev only: the trial faces (ABC Favorit, Domaine Display) from the git-ignored public/fonts, as on the site. A build
// falls back to Geist and Instrument Serif.
if (import.meta.env.DEV) void import("./trial-fonts.css")

const root = document.getElementById("root")
if (root === null) throw new Error("Missing #root element")

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
)
