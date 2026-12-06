import { createFileRoute } from "@tanstack/react-router"
import { lazy, Suspense, useEffect, useState } from "react"
import { BuiltWith } from "../features/landing/sections/built-with.tsx"
import { Control } from "../features/landing/sections/control.tsx"
import { ClosingCta } from "../features/landing/sections/cta.tsx"
import { Developer } from "../features/landing/sections/developer.tsx"
import { Hero } from "../features/landing/sections/hero.tsx"
import { HowItWorks } from "../features/landing/sections/how-it-works.tsx"
import { Integrate } from "../features/landing/sections/integrate.tsx"
import { Logos } from "../features/landing/sections/logos.tsx"
import { Requests } from "../features/landing/sections/requests.tsx"
import { Rules } from "../features/landing/sections/rules.tsx"
import { Security } from "../features/landing/sections/security.tsx"
import { Workloads } from "../features/landing/sections/workloads.tsx"
import { Footer } from "../features/shell/footer.tsx"
import { seo } from "../lib/seo.ts"

export const Route = createFileRoute("/")({
  head: () => seo({ path: "/" }),
  component: Home
})

// The shared canvas every 3D icon tile draws through; three.js loads once the page is idle.
const Stage = lazy(() => import("@namera-ai/ui/three/stage").then((module) => ({ default: module.Stage })))

function useIdle() {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    const done = () => setIdle(true)
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(done, { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(done, 600)
    return () => clearTimeout(id)
  }, [])
  return idle
}

function Home() {
  const idle = useIdle()
  return (
    <>
      <main id="main">
        <Hero />
        <Logos />
        <HowItWorks />
        <Integrate />
        <Developer />
        <Requests />
        <Rules />
        <Workloads />
        <Security />
        <Control />
        <BuiltWith />
        <ClosingCta />
      </main>
      <Footer wordmark />
      {idle && (
        <Suspense fallback={null}>
          <Stage />
        </Suspense>
      )}
    </>
  )
}
