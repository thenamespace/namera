import * as Arr from "effect/Array"

/*
 * Turns the web docs' MDX into plain Markdown for the docs shipped in the SDK package. The MDX uses a handful of
 * components (Tabs, Callout, Cards); each becomes the Markdown a reader without the site would expect.
 */

const fence = /^(\s*)(`{3,}|~{3,})(.*)$/

/** Where a site link points in the shipped docs, relative to the page's folder; `undefined` keeps it absolute. */
export type LinkMapper = (path: string, hash: string) => string | undefined

/** The frontmatter of an MDX page: its fields (double-quoted, single-quoted or bare scalars) and the body after it. */
export const splitFrontmatter = (
  mdx: string
): { readonly fields: Readonly<Record<string, string>>; readonly body: string } => {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(mdx)
  if (match === null) return { fields: {}, body: mdx }
  const fields: Record<string, string> = {}
  for (const line of match[1]!.split("\n")) {
    const field = /^([\w-]+):\s*(.*)$/.exec(line)
    if (field === null) continue
    const raw = field[2]!.trim()
    fields[field[1]!] = raw.startsWith("\"") ? JSON.parse(raw) as string : raw.replace(/^'(.*)'$/, "$1")
  }
  return { fields, body: mdx.slice(match[0].length) }
}

const attribute = (tag: string, name: string): string | undefined =>
  new RegExp(`\\b${name}=(?:"([^"]*)"|\\{\\s*"([^"]*)"\\s*\\})`).exec(tag)?.slice(1).find((value) =>
    value !== undefined
  )

/** `[{"pnpm","npm"}]` of `<Tabs items={[...]}>`. */
const tabItems = (tag: string): ReadonlyArray<string> => {
  const list = /items=\{(\[[^\]]*\])\}/.exec(tag)?.[1]
  return list === undefined ? [] : JSON.parse(list) as Array<string>
}

const site = "https://namera.ai"

/** Rewrites root-relative links (`](/docs/sdk/x#y)`) through `mapLink`, or to absolute URLs. */
const rewriteLinks = (line: string, mapLink: LinkMapper): string =>
  line.replace(/\]\((\/[^)\s#]*)(#[^)\s]*)?\)/g, (_, path: string, hash: string | undefined) => {
    const mapped = mapLink(path, hash ?? "")
    return `](${mapped ?? `${site}${path}${hash ?? ""}`})`
  })

/** Undoes the MDX escapes of `{`, `}`, `<` and `>` in prose, outside inline code. */
const unescapeProse = (line: string): string =>
  line.split(/(`+[^`]*`+)/).map((part, index) => index % 2 === 1 ? part : part.replace(/\\([{}<>])/g, "$1")).join("")

/** One line of prose: links rewritten and MDX escapes removed. */
const prose = (line: string, mapLink: LinkMapper) => unescapeProse(rewriteLinks(line, mapLink))

/**
 * A code fence's info string for Markdown: `ts title="a.ts"` becomes `ts`, with the title moved to a first-line
 * comment (`// a.ts`) so a snippet checker can resolve imports between the page's blocks. Other titles are dropped.
 */
const fenceInfo = (info: string): { readonly info: string; readonly comment: string | undefined } => {
  const title = /\btitle="([^"]*)"/.exec(info)?.[1]
  const rest = info.replace(/\s*\btitle="[^"]*"/, "").trim()
  const language = rest.split(/\s+/)[0] ?? ""
  const commented = title !== undefined && /\.(m|c)?tsx?$/.test(title) && /^(ts|tsx|typescript)$/.test(language)
  return { info: rest, comment: commented ? `// ${title}` : undefined }
}

/**
 * Converts the body of an MDX page to Markdown. `<Tabs>` become one bold label per tab, `<Callout>` a blockquote
 * opening with its title, `<Cards>` a list of links; links go through `mapLink`.
 */
export const mdxToMarkdown = (body: string, mapLink: LinkMapper): string => {
  const out: Array<string> = []
  let open: string | undefined
  let tabs: ReadonlyArray<string> = []
  let callout = false
  let card: { title: string; href: string; text: Array<string> } | undefined

  for (const line of body.split("\n")) {
    const marker = fence.exec(line)
    if (open !== undefined) {
      out.push(callout ? `> ${line}`.trimEnd() : line)
      if (marker !== null && marker[2]![0] === open[0] && marker[2]!.length >= open.length) {
        open = undefined
      }
      continue
    }
    if (marker !== null) {
      open = marker[2]!
      const { comment, info } = fenceInfo(marker[3]!)
      const lines = [`${marker[1]}${open}${info}`, ...(comment === undefined ? [] : [`${marker[1]}${comment}`])]
      out.push(...Arr.map(lines, (text) => callout ? `> ${text}`.trimEnd() : text))
      continue
    }

    const trimmed = line.trim()
    if (trimmed.startsWith("<Tabs")) {
      tabs = tabItems(trimmed)
      continue
    }
    if (trimmed === "</Tabs>" || trimmed === "</Tab>" || trimmed === "<Cards>" || trimmed === "</Cards>") continue
    if (trimmed.startsWith("<Tab ") || trimmed === "<Tab>") {
      const label = attribute(trimmed, "value") ?? tabs[0] ?? ""
      out.push(`**${label}**`)
      continue
    }
    if (trimmed.startsWith("<Callout")) {
      const title = attribute(trimmed, "title")
      callout = true
      if (title !== undefined) out.push(`> **${prose(title, () => undefined)}**`, ">")
      continue
    }
    if (trimmed === "</Callout>") {
      callout = false
      while (out.at(-1) === ">") out.pop()
      continue
    }
    if (trimmed.startsWith("<Card")) {
      card = { title: attribute(trimmed, "title") ?? "", href: attribute(trimmed, "href") ?? "", text: [] }
      const inline = /<Card[^>]*>(.*)<\/Card>/.exec(trimmed)?.[1]
      if (inline === undefined && !trimmed.endsWith("/>")) continue
      card.text.push(inline ?? "")
    } else if (card !== undefined && trimmed !== "</Card>") {
      card.text.push(trimmed)
      continue
    }
    if (card !== undefined) {
      const text = card.text.join(" ").trim()
      out.push(prose(`- [${card.title}](${card.href})${text === "" ? "" : ` ${text}`}`, mapLink))
      card = undefined
      continue
    }

    out.push(callout ? `> ${prose(line, mapLink)}`.trimEnd() : prose(line, mapLink))
  }
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trim()}\n`
}

/** The reference page's MDX as Markdown: frontmatter to a title and description, `[#id]` heading ids removed. */
export const referenceToMarkdown = (mdx: string, mapLink: LinkMapper): string => {
  const { body, fields } = splitFrontmatter(mdx)
  let open: string | undefined
  const lines = Arr.map(body.split("\n"), (line) => {
    const marker = fence.exec(line)
    if (open !== undefined) {
      if (marker !== null && marker[2]![0] === open[0] && marker[2]!.length >= open.length) open = undefined
      return line
    }
    if (marker !== null) {
      open = marker[2]!
      return `${marker[1]}${open}${marker[3]!.replace(/\s*\btitle="[^"]*"/, "")}`
    }
    return prose(line.replace(/^(#{2,6} .*?) \[#[\w-]+\]$/, "$1"), mapLink)
  })
  const header = [`# ${fields["title"] ?? ""}`, ...(fields["description"] ? [fields["description"]] : [])]
  return `${[...header, lines.join("\n").trim()].join("\n\n")}\n`
}
