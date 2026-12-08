import { type LinkOptions, linkOptions } from "@tanstack/react-router"
import { site } from "../../lib/site.ts"

/** A link in the header's menus: a router page, or a plain URL for anchors, files and other sites. */
export type NavLink =
  | { readonly label: string; readonly link: LinkOptions }
  | { readonly label: string; readonly href: string }

/** A docs page as a nav link. */
export const docs = (label: string, page: string): NavLink => ({
  label,
  link: linkOptions({ to: "/docs/$", params: { _splat: page } })
})

/** The header's menus, in order; the desktop panels add cards beside these lists, the mobile sheet lists them all. */
export const NAV_GROUPS = {
  product: {
    label: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Policies", link: linkOptions({ to: "/policies" }) },
      { label: "Spending limits", link: linkOptions({ to: "/policies/$slug", params: { slug: "spend" } }) },
      docs("Session keys", "sdk/session-keys"),
      docs("Grants", "sdk/grants"),
      docs("Passkey owners", "sdk/add-a-passkey-owner"),
      docs("Multichain grants", "sdk/multichain-grants"),
      docs("Supported chains", "sdk/supported-chains"),
      docs("Security checklist", "sdk/security-checklist")
    ]
  },
  developers: {
    label: "Developers",
    links: [
      docs("Quickstart", "sdk/quickstart"),
      docs("SDK docs", "sdk"),
      docs("API reference", "reference"),
      docs("Contracts", "contracts"),
      docs("Deployments", "contracts/deployments")
    ]
  },
  agents: {
    label: "Agents",
    links: [
      docs("Hand a grant to an agent", "sdk/hand-a-grant-to-an-agent"),
      docs("Act as the agent", "sdk/act-as-the-agent"),
      docs("Let an agent ask", "sdk/let-an-agent-ask-for-access"),
      docs("Check calls first", "sdk/check-calls-before-sending"),
      { label: "llms.txt", href: "/llms.txt" }
    ]
  },
  resources: {
    label: "Resources",
    links: [
      { label: "Ecosystem", link: linkOptions({ to: "/ecosystem" }) },
      { label: "GitHub", href: site.github },
      { label: "X", href: site.x },
      { label: "RSS", href: "/rss.xml" }
    ]
  }
} as const satisfies Record<string, { readonly label: string; readonly links: ReadonlyArray<NavLink> }>

/** The one menu without a panel. */
export const BLOG: NavLink = { label: "Blog", link: linkOptions({ to: "/blog" }) }
