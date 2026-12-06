import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import { createFileRoute, Link } from "@tanstack/react-router"
import { demosIn, sections } from "../features/catalog/catalog.ts"
import { DocPage } from "../features/docs/doc-page.tsx"

export const Route = createFileRoute("/")({ component: Overview })

function Overview() {
  return (
    <DocPage
      eyebrow="@namera-ai/ui"
      title={
        <>
          Everything Namera <em>is</em> made of.
        </>
      }
      lede="Tokens, components, icons, motion, shaders and 3D, rendered live."
    >
      <Wordmark size={18} className="text-fg-2" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <Link
            key={section.id}
            to="/$section"
            params={{ section: section.id }}
            className="group relative grid gap-2 rounded-2xl p-5 surface-card transition-shadow duration-(--duration-base) ease-glide hover:shadow-[inset_0_0_0_1px_var(--line-3)]"
          >
            <span className="font-sans text-title text-fg-1">{section.title}</span>
            <span className="text-sm text-fg-3">{section.description}</span>
            <span className="font-mono text-label text-fg-4 uppercase tabular-nums">
              {section.single === true ? "1 page" : `${demosIn(section.id).length} pages`}
            </span>
          </Link>
        ))}
      </div>
    </DocPage>
  )
}
