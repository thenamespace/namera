import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
// Vite injects the stylesheet; the import exists for its side effect.
// oxlint-disable-next-line import/no-unassigned-import
import "./styles.css"
import { App } from "./App.tsx"

const root = document.getElementById("root")
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
