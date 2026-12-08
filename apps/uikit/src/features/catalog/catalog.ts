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
}

export interface DemoEntry {
  readonly section: string
  readonly slug: string
  readonly title: string
  readonly load: () => Promise<DemoModule>
}

/** Sidebar order. A demo lives at src/demos/<section>/<slug>.tsx and is served at /<section>/<slug>. */
export const sections: ReadonlyArray<Section> = [
  { id: "brand", title: "Brand", description: "The mark, its lockups, the app icon and how Namera speaks." },
  { id: "foundations", title: "Foundations", description: "Color, type, space, motion, icons and surfaces." },
  { id: "components", title: "Components", description: "Accessible building blocks on ui-sdk." },
  { id: "data", title: "Data", description: "Forms, tables, charts and code." },
  { id: "patterns", title: "Patterns", description: "Product moments composed from the components." },
  { id: "3d", title: "3D", description: "The studio, materials and objects." },
  {
    id: "illustrations",
    title: "Illustrations",
    description: "The site's scenes: the permission layers, the machine, requests and the developer cards."
  },
  { id: "social", title: "Social", description: "Link cards, avatars, banners, posts and icons, ready to export." }
]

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
  "blog-covers": "Blog covers"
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

export const demosIn = (section: string) => demos.filter((demo) => demo.section === section)

export const findDemo = (section: string, slug: string) =>
  demos.find((demo) => demo.section === section && demo.slug === slug)
