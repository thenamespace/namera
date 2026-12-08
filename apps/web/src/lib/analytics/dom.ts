import { track, trackBeforeLeaving } from "./client.ts"
import type { Location, SocialSite } from "./events.ts"

/*
 * Click and visibility tracking for the whole document, so components only mark elements instead of wiring handlers:
 *
 * - `data-cta="<id>"` on a link or button: `cta_clicked`.
 * - `data-analytics-location="<Location>"` on a container: where clicks inside it came from. Without one, the
 *   header, footer and docs are recognised by their elements.
 * - Links in the header menus, the mobile menu and the footer: `nav_link_clicked`.
 * - Links to other sites: `outbound_link_clicked`, and `social_link_clicked` for GitHub, X, Telegram and RSS.
 * - `<section data-section="<id>">` on the landing page: `section_viewed` once half of it is on screen.
 * - In the docs, Fumadocs' code block copy buttons (`docs_code_copied`) and table of contents (`docs_toc_clicked`).
 */

const docsSlug = () => window.location.pathname.replace(/^\/docs\/?/, "")

/** Docs clicks Fumadocs renders itself; true when the click was one of them. */
function onDocsClick(element: HTMLElement): boolean {
  if (!window.location.pathname.startsWith("/docs")) return false
  const figure = element.closest("figure")
  const code = figure?.querySelector("pre")
  if (
    element instanceof HTMLButtonElement && figure !== null && figure !== undefined && code !== null &&
    code !== undefined
  ) {
    const language = figure.querySelector("code")?.dataset["language"] ??
      code.className.match(/language-(\w+)/)?.[1] ?? "unknown"
    const lines = code.querySelectorAll(".line").length || (code.textContent ?? "").split("\n").length
    track("docs_code_copied", { slug: docsSlug(), language, lines })
    return true
  }
  if (element instanceof HTMLAnchorElement && element.closest("#nd-toc, [data-toc-popover-content]") !== null) {
    track("docs_toc_clicked", { slug: docsSlug(), heading: element.textContent?.trim().slice(0, 80) ?? "" })
    return true
  }
  return false
}

const SOCIAL_HOSTS: Readonly<Record<string, SocialSite>> = {
  "github.com": "github",
  "x.com": "x",
  "twitter.com": "x",
  "t.me": "telegram"
}

function locationOf(element: Element): Location {
  const marked = element.closest<HTMLElement>("[data-analytics-location]")?.dataset["analyticsLocation"]
  if (marked !== undefined) return marked as Location
  if (element.closest("footer") !== null) return "footer"
  if (element.closest("header") !== null) return "header"
  if (window.location.pathname.startsWith("/docs")) return "docs"
  return "section"
}

function onClick(event: MouseEvent) {
  const target = event.target
  if (!(target instanceof Element)) return
  const element = target.closest<HTMLElement>("a[href], button, [data-cta]")
  if (element === null || onDocsClick(element)) return
  const location = locationOf(element)
  const href = element instanceof HTMLAnchorElement ? element.href : ""
  const cta = element.dataset["cta"]
  if (cta !== undefined) {
    const leaves = href !== "" && new URL(href).host !== window.location.host
    ;(leaves ? trackBeforeLeaving : track)("cta_clicked", { cta, location, href })
  }
  if (!(element instanceof HTMLAnchorElement)) return

  const url = new URL(element.href)
  if (url.pathname === "/rss.xml") {
    track("social_link_clicked", { site: "rss", location })
    return
  }
  if (url.host !== window.location.host) {
    const host = url.host.replace(/^www\./, "")
    const social = SOCIAL_HOSTS[host]
    if (social !== undefined) trackBeforeLeaving("social_link_clicked", { site: social, location })
    trackBeforeLeaving("outbound_link_clicked", { host, href: url.origin + url.pathname, location })
    return
  }
  if (location === "header_menu" || location === "mobile_menu" || location === "footer" || location === "header") {
    track("nav_link_clicked", { location, label: element.textContent?.trim().slice(0, 60) ?? "", href: url.pathname })
  }
}

/** Fires `section_viewed` once per section per page view, when half of it is on screen. */
function observeSections(pathname: string): () => void {
  const sections = [...document.querySelectorAll<HTMLElement>("section[data-section]")]
  if (sections.length === 0 || typeof IntersectionObserver === "undefined") return () => undefined
  const seen = new Set<string>()
  const page = pathname
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const id = (entry.target as HTMLElement).dataset["section"]
      // Half the section on screen, or, for a section taller than the screen, half the screen filled by it.
      const enough = entry.intersectionRatio >= 0.5 || entry.intersectionRect.height >= window.innerHeight * 0.5
      if (!entry.isIntersecting || !enough || id === undefined || seen.has(`${page}#${id}`)) continue
      seen.add(`${page}#${id}`)
      track("section_viewed", { section_id: id, section_index: sections.indexOf(entry.target as HTMLElement) })
    }
  }, { threshold: [0, 0.1, 0.25, 0.5, 0.75] })
  for (const section of sections) observer.observe(section)
  return () => observer.disconnect()
}

let stopSections: () => void = () => undefined

/** Starts document-wide click tracking. Safe to call more than once. */
export function startDomTracking(): void {
  if (typeof document === "undefined" || document.documentElement.dataset["analyticsDom"] === "on") return
  document.documentElement.dataset["analyticsDom"] = "on"
  document.addEventListener("click", onClick, { capture: true })
}

/** Re-arms section tracking for the page at `pathname`; call after every navigation. */
export function trackSectionsOfPage(pathname: string): void {
  stopSections()
  stopSections = observeSections(pathname)
}
