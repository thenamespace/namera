import { Icon } from "@namera-ai/ui/icons/icon"
import { CodeIcon, GuideIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { Link, useLocation } from "@tanstack/react-router"
import type * as PageTree from "fumadocs-core/page-tree"
import { firstPageUnder, placeOf } from "./packages.tsx"

/** Guides and API reference, at the top of the docs sidebar, for the package being read. */
export function SectionLinks({ tree }: { readonly tree: PageTree.Root }) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const { pkg, reference } = placeOf(pathname)
  const slug = pkg?.slug ?? "sdk"
  const links = [
    { label: "Guides", href: firstPageUnder(tree, `/docs/${slug}`), icon: GuideIcon, active: !reference },
    { label: "API reference", href: firstPageUnder(tree, `/docs/reference/${slug}`), icon: CodeIcon, active: reference }
  ] as const
  return (
    <nav aria-label="Docs sections" className="docs-section-links -mb-3 flex flex-col border-b border-fd-border pb-3">
      {links.map((link) => (
        <Link
          key={link.label}
          to="/docs/$"
          params={{ _splat: link.href.slice("/docs/".length) }}
          aria-current={link.active ? "page" : undefined}
          className={cn(
            "docs-section-link flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-start no-underline outline-none transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring",
            link.active
              ? "bg-fd-accent text-fd-accent-foreground"
              : "text-fd-muted-foreground hover:text-fd-accent-foreground"
          )}
        >
          <Icon icon={link.icon} size={16} />
          {link.label}
        </Link>
      ))}
    </nav>
  )
}
