import * as Arr from "effect/Array"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"
import * as Schema from "effect/Schema"
import { globSync } from "glob"

import { SetupError } from "../errors.ts"
import { codeBlock } from "../reference/mdx.ts"
import { sdkModules } from "../reference/pages.ts"
import { sdkGroups } from "../reference/sdk.ts"
import { moduleDescription, renderModulePage } from "../reference/sdkPage.ts"
import { type LinkMapper, mdxToMarkdown, referenceToMarkdown, splitFrontmatter } from "./markdown.ts"

/*
 * The docs shipped in @namera-ai/sdk for coding agents. Hand-written: `ai-docs/src/index.md` (the introduction and the
 * rules) and one folder per section with an `index.md` and numbered examples. Generated: the guides (from the web
 * docs' MDX, so they never drift), the API reference (from TSDoc), each section's `LLMS.md` and the root `LLMS.md`.
 */

const docsDir = "apps/web/content/docs/sdk"
const policiesDir = "apps/web/content/policies"

const Meta = Schema.fromJsonString(Schema.Struct({ pages: Schema.Array(Schema.String) }))

/** The sidebar groups of the SDK docs (`---Group---` separators in `meta.json`) and their page slugs, in order. */
export const sidebarGroups = (pages: ReadonlyArray<string>): ReadonlyMap<string, ReadonlyArray<string>> => {
  const groups = new Map<string, Array<string>>()
  let current: Array<string> | undefined
  for (const page of pages) {
    const separator = /^---(.+)---$/.exec(page)?.[1]
    if (separator !== undefined) groups.set(separator, current = [])
    else current?.push(page)
  }
  return groups
}

/** Links between the shipped files, from a file at `from` (relative to the docs root `ai-docs/`). */
const linksFrom = (from: string): LinkMapper => (path, hash) => {
  const target = (() => {
    const sdk = /^\/docs\/sdk\/([\w-]+)\/?$/.exec(path)?.[1]
    if (sdk !== undefined) return `guides/sdk/${sdk}.md`
    if (/^\/docs\/sdk\/?$/.test(path)) return "guides/sdk/index.md"
    const reference = /^\/docs\/reference\/sdk\/([\w-]+)\/?$/.exec(path)?.[1]
    if (reference !== undefined) return `reference/${reference}.md`
    const policy = /^\/policies\/([\w-]+)\/?$/.exec(path)?.[1]
    if (policy !== undefined) return `guides/policies/${policy}.md`
    return undefined
  })()
  if (target === undefined) return undefined
  const relative = targetRelative(from, target)
  return `${relative}${hash}`
}

/** `target` relative to the folder of `from`, both relative to the same root, with a leading `./` when needed. */
const targetRelative = (from: string, target: string): string => {
  const fromParts = from.split("/").slice(0, -1)
  const targetParts = target.split("/")
  let shared = 0
  while (shared < fromParts.length && fromParts[shared] === targetParts[shared]) shared++
  const up = fromParts.length - shared
  const relative = [...Array.from({ length: up }, () => ".."), ...targetParts.slice(shared)].join("/")
  return up === 0 ? `./${relative}` : relative
}

interface Guide {
  readonly file: string
  readonly title: string
  readonly description: string
  readonly markdown: string
}

const guideFrom = (file: string, mdx: string, kind: "sdk" | "policies"): Guide => {
  const { body, fields } = splitFrontmatter(mdx)
  const title = kind === "policies" ? fields["name"] ?? fields["title"] ?? "" : fields["title"] ?? ""
  const description = (kind === "policies" ? fields["summary"] : fields["description"]) ?? ""
  const builder = kind === "policies" && fields["builder"] !== undefined ? `\n\nBuilder: \`${fields["builder"]}\`` : ""
  const header = `# ${title}\n\n${description}${builder}`
  return { file, title, description, markdown: `${header}\n\n${mdxToMarkdown(body, linksFrom(file))}` }
}

/** A numbered example: `@title` and description from its leading JSDoc; files starting with `0` are shown inline. */
const example = (file: string, source: string): string | SetupError => {
  const match = /^\/\*\*\s*\* @title ([^\n]+)\n([\s\S]*?)\*\/\s*([\s\S]+)$/.exec(source)
  if (match === null) return SetupError.make({ message: `Expected a leading @title in ${file}` })
  const name = file.split("/").at(-1)!
  const description = match[2]!.replace(/^ *\* ?/gm, "").trim()
  if (!name.startsWith("0")) return `- [${match[1]}](./${name}) ${description.replaceAll("\n", " ")}`
  return Arr.join([`## ${match[1]}`, description, codeBlock("ts", match[3]!)].filter((block) => block !== ""), "\n\n")
}

const SectionFields = Schema.Struct({
  title: Schema.String,
  description: Schema.String,
  guides: Schema.String
})

/**
 * Every generated file, by path relative to the repository root. `guides` in a section's frontmatter names the
 * sidebar group of `meta.json` it lists, or `policies` for the policy catalog; every group must have a section.
 */
export const generate = Effect.fn("aiDocs.generate")(function*(root: string) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const read = (file: string) => fs.readFileString(path.join(root, file))

  const groups = sidebarGroups(
    (yield* read(`${docsDir}/meta.json`).pipe(
      Effect.flatMap(Schema.decodeUnknownEffect(Meta))
    )).pages
  )
  const files = new Map<string, string>()

  const guides = new Map<string, Guide>()
  for (const slug of Arr.flatten([...groups.values()])) {
    const guide = guideFrom(`guides/sdk/${slug}.md`, yield* read(`${docsDir}/${slug}.mdx`), "sdk")
    guides.set(`sdk/${slug}`, guide)
  }
  const policySlugs = globSync("*.mdx", { cwd: path.join(root, policiesDir) }).map((file) => file.slice(0, -4)).sort()
  for (const slug of policySlugs) {
    guides.set(
      `policies/${slug}`,
      guideFrom(`guides/policies/${slug}.md`, yield* read(`${policiesDir}/${slug}.mdx`), "policies")
    )
  }
  for (const guide of guides.values()) files.set(`ai-docs/${guide.file}`, guide.markdown)

  const sectionLinks: Array<string> = []
  const covered = new Set<string>()
  for (
    const folder of globSync("[0-9]*/", { cwd: path.join(root, "ai-docs/src") }).map((dir) => dir.replace(/\/$/, ""))
      .sort()
  ) {
    const index = yield* read(`ai-docs/src/${folder}/index.md`)
    const { body, fields } = splitFrontmatter(index)
    const meta = yield* Schema.decodeUnknownEffect(SectionFields)(fields).pipe(
      Effect.mapError(() =>
        SetupError.make({ message: `ai-docs/src/${folder}/index.md needs title, description and guides` })
      )
    )
    const slugs = meta.guides === "policies"
      ? Arr.map(policySlugs, (slug) => `policies/${slug}`)
      : Arr.map(groups.get(meta.guides) ?? [], (slug) => `sdk/${slug}`)
    if (meta.guides !== "policies" && !groups.has(meta.guides)) {
      return yield* SetupError.make({ message: `ai-docs/src/${folder}: no sidebar group named "${meta.guides}"` })
    }
    covered.add(meta.guides)
    const guideLinks = Arr.map(slugs, (slug) => {
      const guide = guides.get(slug)!
      return `- [${guide.title}](../../${guide.file}) ${guide.description}`
    })
    const examples: Array<string> = []
    for (const file of globSync("[0-9]*.ts", { cwd: path.join(root, "ai-docs/src", folder) }).sort()) {
      const block = example(`ai-docs/src/${folder}/${file}`, yield* read(`ai-docs/src/${folder}/${file}`))
      if (typeof block !== "string") return yield* block
      examples.push(block)
    }
    const blocks = [`# ${meta.title}`, body.trim(), "## Guides", guideLinks.join("\n"), ...examples]
    files.set(`ai-docs/src/${folder}/LLMS.md`, `${blocks.filter((block) => block !== "").join("\n\n")}\n`)
    sectionLinks.push(`- **[${meta.title}](./ai-docs/src/${folder}/LLMS.md)** ${meta.description}`)
  }
  const missing = [...groups.keys(), "policies"].filter((group) => !covered.has(group))
  if (missing.length > 0) {
    return yield* SetupError.make({ message: `No ai-docs section lists the guides of: ${missing.join(", ")}` })
  }

  const modules = yield* sdkModules(path.join(root, "packages/sdk/src"))
  for (const module of modules) {
    const file = `reference/${module.slug}.md`
    files.set(`ai-docs/${file}`, referenceToMarkdown(renderModulePage(module), linksFrom(file)))
  }
  const grouped = new Set(Arr.flatMap(sdkGroups, (group) => group.slugs))
  const referenceGroups = [
    ...sdkGroups,
    { title: "Errors", slugs: Arr.filter(Arr.map(modules, (m) => m.slug), (slug) => slug.endsWith("-error")) },
    {
      title: "Other",
      slugs: Arr.filter(Arr.map(modules, (m) => m.slug), (slug) => !grouped.has(slug) && !slug.endsWith("-error"))
    }
  ]
  const referenceIndex = Arr.flatMap(referenceGroups, (group) => {
    const entries = Arr.flatMap(group.slugs, (slug) => {
      const module = modules.find((candidate) => candidate.slug === slug)
      return module === undefined
        ? []
        : [`- [\`${module.name}\`](./${slug}.md) from \`${module.entry}\`: ${moduleDescription(module)}`]
    })
    return entries.length === 0 ? [] : [`## ${group.title}`, entries.join("\n")]
  })
  files.set(
    "ai-docs/reference/README.md",
    `${
      [
        "# API reference",
        "One page per public module of `@namera-ai/sdk`, generated from its TSDoc. Each page lists the module's " +
        "exports with their signatures and examples. For tasks that combine modules, start from the " +
        "[getting started guide](../src/01_getting-started/LLMS.md).",
        ...referenceIndex
      ].join("\n\n")
    }\n`
  )

  const intro = (yield* read("ai-docs/src/index.md")).trim().replaceAll("](../", "](./ai-docs/")
  files.set(
    "LLMS.md",
    `${
      [
        intro,
        "## Guides",
        sectionLinks.join("\n"),
        "## API reference",
        "Look up any public import in the [API reference](./ai-docs/reference/README.md), or read the source under " +
        "`src/`: every module is one file with its TSDoc."
      ].join("\n\n")
    }\n`
  )
  return files
})
