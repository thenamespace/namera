import type { PageType } from "./events.ts"

/** What kind of page a path is, and its slug within its section: added to every event, autocapture included. */
export function pageContext(pathname: string): { readonly page_type: PageType; readonly page_slug?: string } {
  const parts = pathname.split("/").filter(Boolean)
  const [section, ...rest] = parts
  const slug = rest.join("/")
  switch (section) {
    case undefined:
      return { page_type: "home" }
    case "docs":
      return { page_type: rest[0] === "reference" ? "docs_reference" : "docs", page_slug: slug }
    case "blog":
      return slug === "" ? { page_type: "blog_index" } : { page_type: "blog_post", page_slug: slug }
    case "policies":
      return slug === "" ? { page_type: "policies_index" } : { page_type: "policy", page_slug: slug }
    case "ecosystem":
      return slug === "" ? { page_type: "ecosystem_index" } : { page_type: "ecosystem_project", page_slug: slug }
    default:
      return { page_type: "other", page_slug: parts.join("/") }
  }
}

export const viewport = (): "phone" | "tablet" | "desktop" =>
  window.innerWidth < 640 ? "phone" : window.innerWidth < 1024 ? "tablet" : "desktop"
