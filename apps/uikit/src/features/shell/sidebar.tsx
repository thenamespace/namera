import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@namera-ai/ui/components/ui/collapsible"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ChevronDownIcon } from "@namera-ai/ui/icons/set"
import { Link, useLocation } from "@tanstack/react-router"
import { useState } from "react"
import { demosIn, groups, type Section, sections } from "../catalog/catalog.ts"

export interface SidebarNavProps {
  /** Called after a link is followed, so the mobile sheet can close. */
  readonly onNavigate?: () => void
}

const itemProps = {
  className:
    "relative flex h-[30px] items-center rounded-lg px-2.5 font-sans text-[13.5px] text-fg-3 transition-colors duration-(--duration-fast) hover:bg-ink-2 hover:text-fg-1",
  activeProps: { className: "bg-ink-3 text-fg-1!" }
}

/** One collapsible section: closed by default, open while one of its pages is showing. */
function SidebarSection({ section, onNavigate }: { readonly section: Section; readonly onNavigate?: () => void }) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const here = pathname === `/${section.id}` || pathname.startsWith(`/${section.id}/`)
  const [open, setOpen] = useState(here)
  // Arriving in a closed section from elsewhere (search, the overview) opens it.
  const [wasHere, setWasHere] = useState(here)
  if (here !== wasHere) {
    setWasHere(here)
    if (here) setOpen(true)
  }
  const items = demosIn(section.id)
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="grid">
      <CollapsibleTrigger className="h-[30px] w-full justify-between rounded-lg px-2.5 text-[13.5px] font-medium text-fg-2 data-open:text-fg-1">
        {section.title}
        <Icon icon={ChevronDownIcon} />
      </CollapsibleTrigger>
      <CollapsiblePanel>
        <div className="ml-2.5 grid gap-px border-l border-line-1 py-1 pl-2">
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
      </CollapsiblePanel>
    </Collapsible>
  )
}

/** The section and page links, shared by the desktop sidebar and the mobile sheet. */
export function SidebarNav({ onNavigate }: SidebarNavProps) {
  return (
    <nav
      aria-label="UI kit"
      className="flex-1 overflow-y-auto px-3 pb-10 [mask-image:linear-gradient(to_bottom,transparent,#000_12px,#000_calc(100%-40px),transparent)]"
    >
      {groups.map((group) => (
        <div key={group.id} className="grid gap-px pt-5">
          <span className="px-2.5 pb-2 font-mono text-label text-fg-4 uppercase">{group.title}</span>
          {sections.filter((section) => section.group === group.id && demosIn(section.id).length > 0).map((section) => (
            <SidebarSection key={section.id} section={section} {...(onNavigate === undefined ? {} : { onNavigate })} />
          ))}
        </div>
      ))}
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
