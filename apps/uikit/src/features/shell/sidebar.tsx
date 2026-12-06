import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import { Link } from "@tanstack/react-router"
import { demosIn, sections } from "../catalog/catalog.ts"

export interface SidebarNavProps {
  /** Called after a link is followed, so the mobile sheet can close. */
  readonly onNavigate?: () => void
}

const itemProps = {
  className:
    "relative flex h-[30px] items-center rounded-lg px-2.5 font-sans text-[13.5px] text-fg-3 transition-colors duration-(--duration-fast) hover:bg-ink-2 hover:text-fg-1",
  activeProps: { className: "bg-ink-3 text-fg-1!" }
}

/** The section and page links, shared by the desktop sidebar and the mobile sheet. */
export function SidebarNav({ onNavigate }: SidebarNavProps) {
  return (
    <nav
      aria-label="UI kit"
      className="flex-1 overflow-y-auto px-3 pb-10 [mask-image:linear-gradient(to_bottom,transparent,#000_12px,#000_calc(100%-40px),transparent)]"
    >
      {sections.map((section) => {
        const items = demosIn(section.id)
        if (items.length === 0) return null
        if (section.single === true) {
          return (
            <div key={section.id} className="grid pt-3">
              <Link to="/$section" params={{ section: section.id }} onClick={onNavigate} {...itemProps}>
                {section.title}
              </Link>
            </div>
          )
        }
        return (
          <div key={section.id} className="grid gap-px pt-4 pb-1">
            <Link
              to="/$section"
              params={{ section: section.id }}
              activeOptions={{ exact: true }}
              onClick={onNavigate}
              className="px-2.5 pb-2 font-mono text-label text-fg-4 uppercase hover:text-fg-2"
            >
              {section.title}
            </Link>
            {items.map((demo) => (
              <Link
                key={demo.slug}
                to="/$section/$slug"
                params={{ section: demo.section, slug: demo.slug }}
                onClick={onNavigate}
                {...itemProps}
              >
                {demo.title}
              </Link>
            ))}
          </div>
        )
      })}
    </nav>
  )
}

export function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-fg-1">
      <Wordmark size={16} />
      <span className="ml-auto font-mono text-[11px] text-fg-3">UI kit</span>
    </Link>
  )
}

export function SearchButton({ onOpen }: { readonly onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex h-[34px] w-full cursor-pointer items-center gap-2 rounded-[10px] bg-control pr-2 pl-2.5 text-left font-sans text-[13px] text-fg-3 shadow-[inset_0_0_0_1px_var(--line-2)] transition-colors duration-(--duration-fast) hover:bg-control-hover hover:text-fg-2"
    >
      Search
      <span className="ml-auto flex gap-[3px]">
        <kbd className="grid h-[18px] min-w-[18px] place-items-center rounded-[5px] bg-ink-4 px-1 font-sans text-[10.5px] text-fg-2 shadow-hairline">
          ⌘
        </kbd>
        <kbd className="grid h-[18px] min-w-[18px] place-items-center rounded-[5px] bg-ink-4 px-1 font-sans text-[10.5px] text-fg-2 shadow-hairline">
          K
        </kbd>
      </span>
    </button>
  )
}

export function Sidebar({ onSearch }: { readonly onSearch: () => void }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line-1 bg-ink-0 lg:flex">
      <div className="grid gap-3.5 px-4 pt-5 pb-3">
        <Brand />
        <SearchButton onOpen={onSearch} />
      </div>
      <SidebarNav />
    </aside>
  )
}
