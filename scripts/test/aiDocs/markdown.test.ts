import { assert, describe, it } from "@effect/vitest"

import { mdxToMarkdown, referenceToMarkdown, splitFrontmatter } from "../../aiDocs/markdown.ts"

const links = (path: string, hash: string) =>
  path.startsWith("/docs/sdk/") ? `./${path.slice(10)}.md${hash}` : undefined

describe("splitFrontmatter", () => {
  it("reads double-quoted, single-quoted and bare values", () => {
    const { body, fields } = splitFrontmatter(
      "---\ntitle: Quickstart\ndescription: \"A \\\"b\\\"\"\nkind: 'x'\n---\n\nBody"
    )
    assert.deepStrictEqual(fields, { title: "Quickstart", description: "A \"b\"", kind: "x" })
    assert.strictEqual(body, "\nBody")
  })
})

describe("mdxToMarkdown", () => {
  it("turns each tab into a bold label over its content", () => {
    const mdx = [
      "<Tabs items={[\"pnpm\",\"npm\"]}>",
      "<Tab value=\"pnpm\">",
      "",
      "```sh",
      "pnpm add x",
      "```",
      "",
      "</Tab>",
      "</Tabs>"
    ]
    assert.strictEqual(mdxToMarkdown(mdx.join("\n"), links), "**pnpm**\n\n```sh\npnpm add x\n```\n")
  })

  it("turns a callout into a blockquote that opens with its title, code included", () => {
    const mdx = [
      "<Callout tone=\"danger\" title=\"Never ship it\">",
      "**Bold** text.",
      "```ts",
      "a()",
      "```",
      "</Callout>"
    ]
    assert.strictEqual(
      mdxToMarkdown(mdx.join("\n"), links),
      "> **Never ship it**\n>\n> **Bold** text.\n> ```ts\n> a()\n> ```\n"
    )
  })

  it("turns cards into a list of links", () => {
    const mdx = [
      "<Cards>",
      "  <Card title=\"Define a session\" href=\"/docs/sdk/define-a-session\">",
      "    Choose the policies.",
      "  </Card>",
      "</Cards>"
    ]
    assert.strictEqual(
      mdxToMarkdown(mdx.join("\n"), links),
      "- [Define a session](./define-a-session.md) Choose the policies.\n"
    )
  })

  it("maps site links, keeps the rest absolute and undoes MDX escapes outside code", () => {
    assert.strictEqual(
      mdxToMarkdown("See [a](/docs/sdk/a#b), [c](/docs/contracts/c) and `\\{x\\}` \\{y\\}.", links),
      "See [a](./a.md#b), [c](https://namera.ai/docs/contracts/c) and `\\{x\\}` {y}.\n"
    )
  })

  it("moves a TypeScript block's title into a first-line comment so blocks can import each other", () => {
    assert.strictEqual(
      mdxToMarkdown("```ts title=\"account.ts\"\nexport const a = 1\n```\n```text title=\"Output\"\n1\n```", links),
      "```ts\n// account.ts\nexport const a = 1\n```\n```text\n1\n```\n"
    )
  })
})

describe("referenceToMarkdown", () => {
  it("turns the frontmatter into a title and description and drops heading ids", () => {
    const mdx =
      "---\ntitle: \"Grant\"\ndescription: \"Grants.\"\ntype: \"reference\"\n---\n\n## Errors [#errors]\n\n```ts title=\"Example\"\nx\n```"
    assert.strictEqual(referenceToMarkdown(mdx, links), "# Grant\n\nGrants.\n\n## Errors\n\n```ts\nx\n```\n")
  })
})
