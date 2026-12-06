import { Mark } from "@namera-ai/ui/components/brand/mark"
import { Link } from "@tanstack/react-router"
import { demosIn, sections } from "../catalog/catalog.ts"

export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line-1 bg-linear-to-b from-ink-1 to-ink-0 lg:flex">
      <Link to="/" className="flex items-center gap-2.5 px-5 pt-5 pb-4 text-fg-1">
        <Mark size={20} />
        <span className="font-sans text-[15px] font-medium tracking-[-0.03em]">Namera</span>
        <span className="ml-auto font-mono text-[11px] text-fg-3">UI kit</span>
      </Link>
      <nav
        aria-label="UI kit"
        className="flex-1 overflow-y-auto px-3 pb-10 [mask-image:linear-gradient(to_bottom,transparent,#000_12px,#000_calc(100%-40px),transparent)]"
      >
        {sections.map((section) => {
          const items = demosIn(section.id)
          if (items.length === 0) return null
          return (
            <div key={section.id} className="grid gap-px pt-4 pb-1">
              <Link
                to="/$section"
                params={{ section: section.id }}
                className="px-2.5 pb-2 font-mono text-label text-fg-4 uppercase hover:text-fg-2"
              >
                {section.title}
              </Link>
              {items.map((demo) => (
                <Link
                  key={demo.slug}
                  to="/$section/$slug"
                  params={{ section: demo.section, slug: demo.slug }}
                  className="relative flex h-[30px] items-center rounded-lg px-2.5 font-sans text-[13.5px] text-fg-3 transition-colors duration-(--duration-fast) hover:bg-white/3 hover:text-fg-1"
                  activeProps={{
                    className:
                      "bg-white/5 text-fg-1! shadow-[inset_0_0_0_0.75px_var(--line-1),inset_0_1px_0_rgb(255_255_255/0.04)]"
                  }}
                >
                  {demo.title}
                </Link>
              ))}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
