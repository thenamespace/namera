import type { ComponentType } from "react"

/** What a demo module exports: the demo itself, and optionally how the catalogue should present it. */
export interface DemoModule {
  readonly default: ComponentType
  readonly meta?: DemoMeta
}

export interface DemoMeta {
  readonly title?: string
  readonly description?: string
}

export interface Section {
  readonly id: string
  readonly title: string
  readonly description: string
  /** A section with one page: it is that page, linked by its title with no heading above it. */
  readonly single?: boolean
  /** The sidebar group: Make holds what marketing uses, Build what engineers use. */
  readonly group: "make" | "build"
  /** Page slugs in the order the sidebar lists them first; the rest follow alphabetically. */
  readonly order?: ReadonlyArray<string>
}

export interface DemoEntry {
  readonly section: string
  readonly slug: string
  readonly title: string
  readonly load: () => Promise<DemoModule>
}

/** Sidebar order. A demo lives at src/demos/<section>/<slug>.tsx and is served at /<section>/<slug>. */
export const sections: ReadonlyArray<Section> = [
  {
    id: "social",
    title: "Social",
    group: "make",
    description: "Blog covers, link cards, posts, banners, avatars and icons, ready to export.",
    order: ["blog-covers", "og-images", "posts", "banners", "profiles", "app-icons"]
  },
  {
    id: "brand",
    title: "Brand",
    group: "make",
    description: "The mark, its lockups, the app icon and how Namera speaks."
  },
  {
    id: "3d",
    title: "3D",
    group: "make",
    description: "Rendered art objects and patterns for covers, the brand's tinted objects, the cover render.",
    order: ["art-studio", "objects", "hero"]
  },
  {
    id: "illustrations",
    title: "Illustrations",
    group: "make",
    description: "The site's scenes: the permission layers, the machine, requests and the developer cards."
  },
  {
    id: "foundations",
    title: "Foundations",
    group: "build",
    description: "Color, type, space, motion, icons and surfaces.",
    order: ["color", "typography", "space", "motion", "icons", "surfaces"]
  },
  { id: "patterns", title: "Patterns", group: "build", description: "Product moments composed from the components." },
  { id: "components", title: "Components", group: "build", description: "Accessible building blocks on ui-sdk." },
  { id: "data", title: "Data", group: "build", description: "Forms, tables, charts and code." }
]

export const groups = [
  { id: "make", title: "Make", description: "Brand and marketing assets" },
  { id: "build", title: "Build", description: "The design system" }
] as const

// Names that a slug can't spell on its own.
const titles: Record<string, string> = {
  "otp-input": "OTP input",
  "3d": "3D",
  "data-table": "Data table",
  "ui-sdk": "ui-sdk",
  space: "Space and depth",
  "og-images": "OG images",
  profiles: "Profile pictures",
  banners: "Banners and headers",
  posts: "Post templates",
  "blog-covers": "Blog covers",
  "art-studio": "Art library"
}

const toTitle = (slug: string) =>
  titles[slug] ?? slug.split("-").map((word, i) => (i === 0 ? word[0]!.toUpperCase() + word.slice(1) : word)).join(" ")

const modules = import.meta.glob<DemoModule>("../../demos/*/*.tsx")

export const demos: ReadonlyArray<DemoEntry> = Object.entries(modules)
  .map(([path, load]) => {
    const [section = "", file = ""] = path.replace("../../demos/", "").split("/")
    const slug = file.replace(/\.tsx$/, "")
    return { section, slug, title: toTitle(slug), load }
  })
  .sort((a, b) => a.title.localeCompare(b.title))

export const sectionById = (id: string) => sections.find((section) => section.id === id)

/** A section's pages: its `order` first, then the rest alphabetically. */
export const demosIn = (section: string) => {
  const order = sectionById(section)?.order ?? []
  const rank = (slug: string) => (order.includes(slug) ? order.indexOf(slug) : order.length)
  return demos.filter((demo) => demo.section === section).sort((a, b) => rank(a.slug) - rank(b.slug))
}

export const findDemo = (section: string, slug: string) =>
  demos.find((demo) => demo.section === section && demo.slug === slug)
