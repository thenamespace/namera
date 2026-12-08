import { Wordmark } from "@namera-ai/ui/components/brand/mark"
import { Icon } from "@namera-ai/ui/icons/icon"
import { GitHubIcon, RssIcon, TelegramIcon, XIcon } from "@namera-ai/ui/icons/set"
import { Link, linkOptions } from "@tanstack/react-router"
import { site } from "../../lib/site.ts"
import { docs, NAV_GROUPS, type NavLink } from "./nav-links.ts"

const COLUMNS: ReadonlyArray<{ readonly title: string; readonly links: ReadonlyArray<NavLink> }> = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Policies", link: linkOptions({ to: "/policies" }) },
      { label: "Spending limits", link: linkOptions({ to: "/policies/$slug", params: { slug: "spend" } }) },
      { label: "Ecosystem", link: linkOptions({ to: "/ecosystem" }) },
      { label: "Blog", link: linkOptions({ to: "/blog" }) }
    ]
  },
  {
    title: "Developers",
    links: [
      docs("Quickstart", "sdk/quickstart"),
      docs("SDK docs", "sdk"),
      docs("API reference", "reference"),
      docs("Contracts", "contracts"),
      docs("Deployments", "contracts/deployments"),
      docs("Security", "contracts/trust-model")
    ]
  },
  { title: "Agents", links: NAV_GROUPS.agents.links }
]

const SOCIAL = [
  { label: "Namera on GitHub", href: site.github, icon: GitHubIcon },
  { label: "Namera on X", href: site.x, icon: XIcon },
  { label: "Namera on Telegram", href: site.telegram, icon: TelegramIcon },
  { label: "The blog's RSS feed", href: "/rss.xml", icon: RssIcon }
] as const

// The year the server started (one deploy); pages are cached, so it is fixed per deploy.
const year = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-line-1">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid content-start gap-4">
          <Wordmark size={18} className="text-fg-1" />
          <p className="max-w-xs text-sm leading-relaxed text-fg-3">
            The permission layer for your wallets. Give AI agents a budget, not your keys.
          </p>
          <ul className="m-0 mt-2 flex list-none gap-1 p-0">
            {SOCIAL.map((social) => (
              <li key={social.href}>
                <a
                  href={social.href}
                  aria-label={social.label}
                  className="grid size-9 place-items-center rounded-xl text-fg-3 transition-colors hover:bg-ink-3 hover:text-fg-1 focus-visible:focus-ring"
                >
                  <Icon icon={social.icon} size={18} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-3 sm:gap-x-16">
          {COLUMNS.map((column) => (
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
      <div className="border-t border-line-1">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-[13.5px] text-fg-3 sm:px-8">
          <span>© {year} Namespace Inc. All rights reserved.</span>
        </div>
      </div>
    </footer>
  )
}
