import * as Arr from "effect/Array"

/** A `**Heading**` section of a TSDoc comment, such as `**Details**`, with its Markdown body. */
export interface TsDocSection {
  readonly heading: string
  readonly body: string
}

/** An `**Example** (Title)` section: its title and the code of its fence. */
export interface TsDocExample {
  readonly title: string | undefined
  readonly language: string
  readonly code: string
}

/** A TSDoc comment as the reference renders it. */
export interface TsDoc {
  /** The text before the first section or tag. */
  readonly summary: string
  /** Every section but the examples, in source order. */
  readonly sections: ReadonlyArray<TsDocSection>
  readonly examples: ReadonlyArray<TsDocExample>
  /** Block tags by name (`since`, `category`, `stability`, …): each occurrence's text, possibly empty. */
  readonly tags: Readonly<Record<string, ReadonlyArray<string>>>
}

const sectionHeading = /^\*\*(?<heading>[^*]+)\*\*(?:\s+\((?<title>.+)\))?\s*$/
const blockTag = /^@(?<name>[A-Za-z][\w:-]*)(?:\s+(?<text>.*))?$/
const fenceOpen = /^(?<fence>`{3,}|~{3,})\s*(?<info>.*)$/

/** The lines of a `/** … *\/` comment, without its delimiters and leading `*`. */
export const commentLines = (comment: string): Array<string> => {
  const inner = comment.replace(/^\/\*\*/, "").replace(/\*\/$/, "")
  const lines = Arr.map(inner.split("\n"), (line) => line.replace(/^\s*\* ?/, "").trimEnd())
  while (lines.length > 0 && lines[0]!.trim() === "") lines.shift()
  while (lines.length > 0 && lines[lines.length - 1]!.trim() === "") lines.pop()
  return lines
}

const trimBlankLines = (lines: ReadonlyArray<string>) => Arr.join(lines, "\n").replace(/^\s*\n/, "").trimEnd()

/** Reads the first fenced block of an example section; `undefined` when it has none. */
const exampleOf = (title: string | undefined, lines: ReadonlyArray<string>): TsDocExample | undefined => {
  const start = lines.findIndex((line) => fenceOpen.test(line.trim()))
  if (start === -1) return undefined
  const { fence, info } = fenceOpen.exec(lines[start]!.trim())!.groups!
  const end = lines.findIndex((line, index) => index > start && line.trim().startsWith(fence!))
  const code = lines.slice(start + 1, end === -1 ? undefined : end)
  return { title, language: info!.split(/\s+/)[0] || "ts", code: Arr.join(code, "\n") }
}

/**
 * Parses a TSDoc comment into its summary, `**Heading**` sections, `**Example** (Title)` code and block tags. Section
 * headings and tags inside fenced code are text, so an example's `@` lines and `**` stay in its code.
 */
export const parseTsDoc = (comment: string): TsDoc => {
  const summary: Array<string> = []
  const sections: Array<TsDocSection> = []
  const examples: Array<TsDocExample> = []
  const tags: Record<string, Array<string>> = {}

  let current: { heading: string; title: string | undefined; lines: Array<string> } | undefined
  let tag: { name: string; lines: Array<string> } | undefined
  let fence: string | undefined

  const closeSection = () => {
    if (current === undefined) return
    const example = current.heading === "Example" ? exampleOf(current.title, current.lines) : undefined
    if (example !== undefined) examples.push(example)
    else {
      const heading = current.title === undefined ? current.heading : `${current.heading} (${current.title})`
      sections.push({ heading, body: trimBlankLines(current.lines) })
    }
    current = undefined
  }
  const closeTag = () => {
    if (tag === undefined) return
    ;(tags[tag.name] ??= []).push(trimBlankLines(tag.lines).trim())
    tag = undefined
  }

  for (const line of commentLines(comment)) {
    const trimmed = line.trim()
    if (fence !== undefined) {
      if (trimmed.startsWith(fence)) fence = undefined
    } else {
      const opened = fenceOpen.exec(trimmed)?.groups?.["fence"]
      if (opened !== undefined) fence = opened
      const tagMatch = opened === undefined ? blockTag.exec(trimmed) : null
      if (tagMatch !== null) {
        closeSection()
        closeTag()
        tag = { name: tagMatch.groups!["name"]!, lines: [tagMatch.groups!["text"] ?? ""] }
        continue
      }
      const headingMatch = opened === undefined && tag === undefined ? sectionHeading.exec(trimmed) : null
      if (headingMatch !== null) {
        closeSection()
        current = { heading: headingMatch.groups!["heading"]!.trim(), title: headingMatch.groups!["title"], lines: [] }
        continue
      }
    }
    if (tag !== undefined) tag.lines.push(line)
    else if (current !== undefined) current.lines.push(line)
    else summary.push(line)
  }
  closeSection()
  closeTag()

  return { summary: trimBlankLines(summary), sections, examples, tags }
}

/** The first value of a block tag, if the comment has it. */
export const tagValue = (doc: TsDoc, name: string): string | undefined => doc.tags[name]?.[0]

/** The first paragraph of a summary. */
export const firstParagraph = (markdown: string): string => markdown.split(/\n\s*\n/)[0]?.trim() ?? ""
