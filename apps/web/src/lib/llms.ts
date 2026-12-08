import type { Node } from "fumadocs-core/page-tree"
import { llms } from "fumadocs-core/source"
import { publishedPosts } from "./blog.ts"
import { absoluteUrl, site } from "./site.ts"
import { docsSource, ecosystemSource, policySource } from "./source.ts"

/*
 * Server only. What agents read: `llms.txt` (llmstxt.org: an H1, a summary blockquote, then H2 sections of
 * `[name](url): description` links, absolute so they survive being pasted elsewhere) and the Markdown of each docs page,
 * which opens with a pointer back to the index and has absolute links.
 */

/** The line every Markdown page opens with, so an agent that lands on one page finds the rest. */
export const INDEX_DIRECTIVE = `> Documentation index for agents: ${
  absoluteUrl("/llms.txt")
}. Every docs page is also Markdown at its URL plus .md.`

/** Root-relative Markdown links and images (`](/docs/x)`) made absolute. */
export const absoluteLinks = (markdown: string): string =>
  markdown.replace(/\]\(\/(?!\/)/g, `](${site.url.replace(/\/$/, "")}/`)

/** `llms-full.txt` and the `.md` twin of every docs page; `llms.txt` itself is `llmsIndex()`. */
export const docsLlms = llms(docsSource, {
  renderPage: async (page) =>
    `# ${page.data.title}\n\n${INDEX_DIRECTIVE}\n\nSource: ${absoluteUrl(page.url)}\n\n${
      absoluteLinks(await page.data.getText("processed"))
    }`
})

interface MarkdownPage {
  readonly url: string
  readonly title: string
  readonly summary: string | undefined
  readonly getText: (type: "processed") => Promise<string>
}

/** A page outside the docs (a policy, a case study, a post) as Markdown, with the same header as the docs' pages. */
async function contentMarkdown(page: MarkdownPage): Promise<string> {
  const summary = page.summary === undefined ? "" : `${page.summary}\n\n`
  return `# ${page.title}\n\n${INDEX_DIRECTIVE}\n\nSource: ${absoluteUrl(page.url)}\n\n${summary}${
    absoluteLinks(await page.getText("processed"))
  }`
}

/** The Markdown twin of `/policies/<slug>`, `/ecosystem/<slug>` or `/blog/<slug>`, or `undefined` when there's none. */
export async function contentMarkdownAt(pathname: string): Promise<string | undefined> {
  const [section, slug] = pathname.replace(/\.md$/, "").split("/").filter(Boolean)
  if (slug === undefined) return undefined
  if (section === "policies") {
    const page = policySource.getPage([slug])
    return page &&
      contentMarkdown({ url: page.url, title: page.data.name, summary: page.data.summary, getText: page.data.getText })
  }
  if (section === "ecosystem") {
    const page = ecosystemSource.getPage([slug])
    return page &&
      contentMarkdown({ url: page.url, title: page.data.title, summary: page.data.tagline, getText: page.data.getText })
  }
  if (section === "blog") {
    const page = publishedPosts().find((post) => post.slugs[0] === slug)
    return page &&
      contentMarkdown({
        url: page.url,
        title: page.data.title,
        summary: page.data.description,
        getText: page.data.getText
      })
  }
  return undefined
}

const markdownUrl = (url: string) => absoluteUrl(`${url}.md`)

/** One link line: `- [name](url): description`. */
const entry = (name: string, url: string, description?: string) =>
  `- [${name}](${url})${description === undefined || description === "" ? "" : `: ${description}`}`

const descriptionOf = (url: string) => docsSource.getPages().find((page) => page.url === url)?.data.description

/** A docs folder's pages under `###` headings, one per sidebar group (separator). */
function folderLines(nodes: ReadonlyArray<Node>): Array<string> {
  const lines: Array<string> = []
  for (const node of nodes) {
    if (node.type === "separator") lines.push("", `### ${String(node.name)}`, "")
    else if (node.type === "page") lines.push(entry(String(node.name), markdownUrl(node.url), descriptionOf(node.url)))
    else if (node.type === "folder") {
      if (node.index !== undefined) {
        lines.push(entry(String(node.name), markdownUrl(node.index.url), descriptionOf(node.index.url)))
      }
      lines.push(...folderLines(node.children))
    }
  }
  return lines
}

/** `llms.txt`: the docs by package and sidebar group, then the rest of the site as optional reading. */
export function llmsIndex(): string {
  const sections = docsSource.getPageTree().children.flatMap((node) => {
    if (node.type !== "folder") return []
    const index = node.index === undefined
      ? []
      : [entry("Overview", markdownUrl(node.index.url), descriptionOf(node.index.url))]
    const lines = [...index, ...folderLines(node.children)]
    // A group heading opens with its own blank line.
    while (lines[0] === "") lines.shift()
    return ["", `## ${String(node.name)}`, "", ...lines]
  })
  const policies = policySource.getPages().map((page) =>
    entry(`Policy: ${page.data.name}`, markdownUrl(page.url), page.data.summary)
  )
  const projects = ecosystemSource.getPages().map((page) =>
    entry(`Case study: ${page.data.title}`, markdownUrl(page.url), page.data.tagline)
  )
  const posts = publishedPosts().map((post) =>
    entry(`Blog: ${post.data.title}`, markdownUrl(post.url), post.data.description)
  )
  return [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    "Namera gives an AI agent a session key for a Kernel smart account, with policies (spend limits, allowed calls, " +
    "rate limits, gas caps) enforced on chain. The SDK is `@namera-ai/sdk` (TypeScript, Promise and Effect APIs).",
    "",
    `Every docs page is Markdown at its URL plus \`.md\`, or with \`Accept: text/markdown\`. All docs in one file: ` +
    `${absoluteUrl("/llms-full.txt")}.`,
    ...sections,
    "",
    "## Optional",
    "",
    entry("All docs in one file", absoluteUrl("/llms-full.txt"), "every docs page above, as Markdown"),
    ...policies,
    ...projects,
    ...posts,
    ""
  ].join("\n")
}
