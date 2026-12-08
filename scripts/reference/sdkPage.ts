import * as Arr from "effect/Array"

import { codeBlock, escapeMdx, frontmatter, heading, inlineCode, plainLine, table, tableCell } from "./mdx.ts"
import type { SdkExport, SdkModule, SdkNamespaceMember } from "./sdk.ts"
import { referenceSummaries } from "./summaries.ts"
import { firstParagraph, tagValue, type TsDoc } from "./tsdoc.ts"

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** An id unique within the page: repeats get `-2`, `-3`, … in page order, so ids stay stable between runs. */
const idAllocator = () => {
  const used = new Map<string, number>()
  return (base: string) => {
    const count = (used.get(base) ?? 0) + 1
    used.set(base, count)
    return count === 1 ? base : `${base}-${count}`
  }
}

/** `Since 2.0.0` and the stability, as inline badges; `undefined` when the comment has neither. */
export const badges = (doc: TsDoc): string | undefined => {
  const since = tagValue(doc, "since")
  const stability = tagValue(doc, "stability")
  const deprecated = doc.tags["deprecated"] !== undefined
  const marks = [
    ...(since === undefined || since === "" ? [] : [`Since ${since}`]),
    ...(stability === undefined || stability === "" ? [] : [capitalize(stability)]),
    ...(deprecated ? ["Deprecated"] : [])
  ]
  return marks.length === 0 ? undefined : Arr.join(Arr.map(marks, inlineCode), " ")
}

/** The prose of a comment: summary, then each section under its bold heading, then `@see` and `@deprecated`. */
export const docBody = (doc: TsDoc): Array<string> => [
  ...(doc.summary === "" ? [] : [escapeMdx(doc.summary)]),
  ...Arr.flatMap(doc.sections, (section) => [`**${escapeMdx(section.heading)}**`, escapeMdx(section.body)]),
  ...Arr.map(doc.tags["deprecated"] ?? [], (text) => `**Deprecated** ${escapeMdx(text)}`),
  ...Arr.map(doc.tags["see"] ?? [], (text) => `**See** ${escapeMdx(text)}`)
]

const examples = (doc: TsDoc) =>
  Arr.map(doc.examples, (example) => codeBlock(example.language, example.code, example.title ?? "Example"))

const namespaceMember = (owner: string, member: SdkNamespaceMember, id: (base: string) => string) => {
  const name = `${owner}.${member.name}`
  const anchor = id(`${owner}-${member.name.replace(/<.*$/, "")}`.toLowerCase())
  const properties = member.properties
  return [
    heading(4, inlineCode(name), anchor),
    ...(member.doc === undefined ? [] : [escapeMdx(member.doc.summary)]),
    ...(member.extends === undefined ? [] : [`Extends ${inlineCode(member.extends)}.`]),
    properties === undefined || properties.length === 0
      ? codeBlock("ts", member.signature)
      : table(
        ["Name", "Type", "Description"],
        Arr.map(properties, (property) => [
          tableCell(inlineCode(`${property.name}${property.optional ? "?" : ""}`)),
          tableCell(inlineCode(property.type)),
          tableCell(property.summary)
        ])
      )
  ]
}

const exportSection = (entry: SdkExport, id: (base: string) => string) => {
  const badgeLine = badges(entry.doc)
  return [
    heading(3, entry.name, id(entry.name.toLowerCase())),
    ...(badgeLine === undefined ? [] : [badgeLine]),
    ...docBody(entry.doc),
    ...(entry.signature === "" ? [] : [codeBlock("ts", entry.signature)]),
    ...examples(entry.doc),
    ...Arr.flatMap(entry.namespace, (member) => namespaceMember(entry.name, member, id))
  ]
}

/** The category of an export: its `@category`, or `utility types` for a namespace that stands on its own. */
const categoryOf = (entry: SdkExport) =>
  tagValue(entry.doc, "category") ?? (entry.signature === "" ? "utility types" : "other")

/** Splits a paragraph after its first sentence: a period, then whitespace or the end. */
const splitFirstSentence = (paragraph: string): readonly [string, string] => {
  const match = /^[\s\S]+?\.(?=\s|$)/.exec(paragraph)
  return match === null ? [paragraph, ""] : [match[0], paragraph.slice(match[0].length).trim()]
}

/** The description of a page: the first sentence of the module's summary, on one line. */
export const moduleDescription = (module: SdkModule): string =>
  module.doc === undefined || module.doc.summary === ""
    ? `The ${module.name} module of @namera-ai/sdk.`
    : plainLine(splitFirstSentence(firstParagraph(module.doc.summary))[0])

/**
 * The reference page of an SDK module: its overview and import, then its exports grouped by `@category` (in the
 * order each category first appears), each with badges, prose, signature, examples and its namespace's types.
 */
export const renderModulePage = (module: SdkModule): string => {
  const id = idAllocator()
  const categories = Arr.dedupe(Arr.map(module.exports, categoryOf))
  // The summary's first sentence is the page's description, which Fumadocs shows under the title; the rest of the
  // summary opens the page.
  const rest = (summary: string) => {
    const [first, ...others] = summary.split(/\n\s*\n/)
    return [splitFirstSentence(first ?? "")[1], ...others].filter((paragraph) => paragraph !== "").join("\n\n")
  }
  const overview = module.doc === undefined
    ? []
    : [
      ...docBody({ ...module.doc, summary: rest(module.doc.summary) }),
      ...examples(module.doc)
    ]
  const blocks = [
    frontmatter({
      title: module.title,
      description: moduleDescription(module),
      summary: referenceSummaries.get(`sdk/${module.slug}`),
      type: "reference"
    }),
    ...overview,
    codeBlock("ts", `import { ${module.name} } from "${module.entry}"`),
    ...Arr.flatMap(categories, (category) => [
      heading(2, escapeMdx(capitalize(category)), id(category.toLowerCase().replace(/\s+/g, "-"))),
      ...module.exports.flatMap((entry) => categoryOf(entry) === category ? exportSection(entry, id) : [])
    ])
  ]
  return `${Arr.join(blocks, "\n\n")}\n`
}
