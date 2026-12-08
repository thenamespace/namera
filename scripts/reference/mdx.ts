import * as Arr from "effect/Array"

const fence = /^\s*(`{3,}|~{3,})/

/** The characters MDX reads as JSX or expressions in prose, and their Markdown escapes. */
const escapeProse = (text: string) => text.replace(/[{}<>]/g, (char) => `\\${char}`)

/** Escapes one line of prose, leaving inline code spans (any number of backticks) as they are. */
const escapeLine = (line: string) => {
  let result = ""
  let index = 0
  while (index < line.length) {
    const open = line.indexOf("`", index)
    if (open === -1) break
    const run = /^`+/.exec(line.slice(open))![0]
    const close = line.indexOf(run, open + run.length)
    // An unmatched backtick run is literal text in CommonMark.
    if (close === -1) break
    result += escapeProse(line.slice(index, open)) + line.slice(open, close + run.length)
    index = close + run.length
  }
  return result + escapeProse(line.slice(index))
}

/**
 * Escapes Markdown for MDX: `{`, `}`, `<` and `>` in prose become literal, while fenced code blocks and inline code
 * stay as written. The `import.meta.vitest` marker of a TSDoc example fence is dropped, since it only matters to the
 * doc tests.
 */
export const escapeMdx = (markdown: string): string => {
  let open: string | undefined
  return Arr.join(
    Arr.map(markdown.split("\n"), (line) => {
      const marker = fence.exec(line)?.[1]
      if (open !== undefined) {
        if (marker !== undefined && marker[0] === open[0] && marker.length >= open.length) open = undefined
        return line
      }
      if (marker !== undefined) {
        open = marker
        return line.replace(/\s+import\.meta\.vitest\s*$/, "")
      }
      return escapeLine(line)
    }),
    "\n"
  )
}

/** Inline code for any text: the delimiter is longer than the longest backtick run inside. */
export const inlineCode = (text: string): string => {
  const longest = Math.max(0, ...Arr.map(text.match(/`+/g) ?? [], (run) => run.length))
  const delimiter = "`".repeat(longest + 1)
  const padded = text.startsWith("`") || text.endsWith("`") ? ` ${text} ` : text
  return `${delimiter}${padded}${delimiter}`
}

/** A fenced code block whose fence is longer than any backtick run in the code, optionally titled. */
export const codeBlock = (language: string, code: string, title?: string): string => {
  const longest = Math.max(2, ...Arr.map(code.match(/`{3,}/g) ?? [], (run) => run.length))
  const delimiter = "`".repeat(longest + 1)
  const info = title === undefined ? language : `${language} title=${JSON.stringify(title)}`
  return `${delimiter}${info}\n${code.trimEnd()}\n${delimiter}`
}

/** One cell of a Markdown table: escaped for MDX, on one line, with its pipes escaped (inline code included). */
export const tableCell = (markdown: string): string =>
  escapeMdx(markdown.replace(/\s*\n\s*/g, " ").trim()).replace(/\|/g, "\\|")

/** A Markdown table; every cell is already a `tableCell`. */
export const table = (header: ReadonlyArray<string>, rows: ReadonlyArray<ReadonlyArray<string>>): string =>
  Arr.join(
    [
      `| ${Arr.join(header, " | ")} |`,
      `| ${Arr.join(Arr.map(header, () => "---"), " | ")} |`,
      ...Arr.map(rows, (row) => `| ${Arr.join(row, " | ")} |`)
    ],
    "\n"
  )

/**
 * The frontmatter of a page, in the order of `fields`; an undefined field is left out. Values are JSON strings, which
 * YAML reads as double-quoted scalars.
 */
export const frontmatter = (fields: Readonly<Record<string, string | undefined>>): string =>
  Arr.join(
    [
      "---",
      ...Arr.flatMap(
        Object.entries(fields),
        ([key, value]) => value === undefined ? [] : [`${key}: ${JSON.stringify(value)}`]
      ),
      "---"
    ],
    "\n"
  )

/** One line of plain text for a description: Markdown emphasis and code marks removed, whitespace collapsed. */
export const plainLine = (markdown: string): string =>
  markdown.replace(/`+/g, "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim()

/** A heading with a stable id (`[#id]`, read by Fumadocs). */
export const heading = (depth: 2 | 3 | 4, text: string, id: string): string => `${"#".repeat(depth)} ${text} [#${id}]`

/**
 * Turns a PascalCase or camelCase name into kebab case: `KernelAccount` → `kernel-account`, `ECDSAValidator` →
 * `ecdsa-validator`. WebAuthn is one word (`webauthn-validator`), as the docs write it.
 */
export const kebabCase = (name: string): string =>
  name
    .replace(/WebAuthn/g, "Webauthn")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/_/g, "-")
    .toLowerCase()
