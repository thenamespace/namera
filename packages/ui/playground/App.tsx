import { type ComponentType, lazy, Suspense, useEffect, useState } from "react"

// Each demo is playground/demos/<name>.tsx with a default export. The hash picks one: #button.
const demos = import.meta.glob<{ default: ComponentType }>("./demos/*.tsx")
const names = Object.keys(demos).map((p) => p.replace("./demos/", "").replace(".tsx", "")).sort()
const pages = Object.fromEntries(names.map((n) => [n, lazy(demos[`./demos/${n}.tsx`]!)]))

export function App() {
  const [name, setName] = useState(() => location.hash.slice(1))
  useEffect(() => {
    const on = () => setName(location.hash.slice(1))
    addEventListener("hashchange", on)
    return () => removeEventListener("hashchange", on)
  }, [])
  const Page = pages[name]
  return (
    <div className="grid min-h-screen grid-cols-[220px_1fr]">
      <nav className="sticky top-0 h-screen overflow-y-auto border-r border-line-1 p-4">
        {names.map((n) => (
          <a
            key={n}
            href={`#${n}`}
            className={`block rounded-md px-2 py-1 text-sm ${
              n === name ? "bg-white/5 text-fg-1" : "text-fg-3 hover:text-fg-1"
            }`}
          >
            {n}
          </a>
        ))}
      </nav>
      <main className="p-10">
        <Suspense fallback={null}>{Page ? <Page /> : <p className="text-fg-3">Pick a demo.</p>}</Suspense>
      </main>
    </div>
  )
}
