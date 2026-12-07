import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import { Link, linkOptions } from "@tanstack/react-router"
import { site } from "../../lib/site.ts"

const columns = [
  {
    title: "Product",
    links: [
      { label: "Docs", link: linkOptions({ to: "/docs/$", params: { _splat: "" } }) },
      { label: "Policies", link: linkOptions({ to: "/policies" }) },
      { label: "Ecosystem", link: linkOptions({ to: "/ecosystem" }) }
    ]
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", link: linkOptions({ to: "/blog" }) },
      { label: "llms.txt", href: "/llms.txt" },
      { label: "RSS", href: "/rss.xml" }
    ]
  },
  {
    title: "Community",
    links: [
      { label: "GitHub", href: site.github },
      { label: "X", href: site.x }
    ]
  }
] as const

// The build year: pages are prerendered, so this is fixed at build.
const year = new Date().getFullYear()

export function Footer({ wordmark = false }: { readonly wordmark?: boolean }) {
  return (
    <footer className="border-t border-line-1">
      {wordmark && (
        <div
          aria-hidden="true"
          className="mx-auto flex max-w-7xl justify-center overflow-hidden px-5 pt-16 [mask:linear-gradient(180deg,#000_30%,transparent)] sm:px-8"
        >
          <Wordmark size={240} className="text-[#1a1c1f] [font-size:clamp(64px,16vw,240px)]!" />
        </div>
      )}
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1fr_auto]">
        <div className="grid content-start gap-4">
          <Wordmark size={18} className="text-fg-1" />
          <p className="max-w-xs text-sm leading-relaxed text-fg-3">
            The permission layer for your wallet. Apache-2.0. Unaudited release candidate: use small amounts.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-3 gap-10 sm:gap-16">
          {columns.map((column) => (
            <div key={column.title} className="grid content-start gap-3">
              <span className="font-mono text-label text-fg-4 uppercase">{column.title}</span>
              {column.links.map((link) =>
                "link" in link
                  ? (
                    <Link key={link.label} {...link.link} className="text-sm text-fg-2 hover:text-fg-1">
                      {link.label}
                    </Link>
                  )
                  : (
                    <a key={link.label} href={link.href} className="text-sm text-fg-2 hover:text-fg-1">
                      {link.label}
                    </a>
                  )
              )}
            </div>
          ))}
        </nav>
      </div>
      <div className="mx-auto flex max-w-7xl justify-between gap-4 border-t border-line-1 px-5 py-6 font-mono text-[11px] text-fg-4 sm:px-8">
        <span>© {year} Namera</span>
        <span>namera.ai</span>
      </div>
    </footer>
  )
}
