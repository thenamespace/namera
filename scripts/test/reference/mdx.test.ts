import { assert, describe, it } from "@effect/vitest"

import { codeBlock, escapeMdx, frontmatter, inlineCode, kebabCase, tableCell } from "../../reference/mdx.ts"

describe("escapeMdx", () => {
  it("escapes braces and angle brackets in prose", () => {
    assert.strictEqual(escapeMdx("A Map<string, { a: 1 }> -> b"), "A Map\\<string, \\{ a: 1 \\}\\> -\\> b")
  })

  it("leaves inline code as written, whatever its delimiter", () => {
    assert.strictEqual(
      escapeMdx("use `{ a }` or `` `0x${string}` `` in <b>"),
      "use `{ a }` or `` `0x${string}` `` in \\<b\\>"
    )
  })

  it("treats an unmatched backtick as text", () => {
    assert.strictEqual(escapeMdx("a ` b {c}"), "a ` b \\{c\\}")
  })

  it("leaves fenced code as written and drops the doc test marker", () => {
    const markdown = ["Before {x}", "```ts import.meta.vitest", "const a = { b: 1 } // <c>", "```", "After <y>"]
    assert.deepStrictEqual(escapeMdx(markdown.join("\n")).split("\n"), [
      "Before \\{x\\}",
      "```ts",
      "const a = { b: 1 } // <c>",
      "```",
      "After \\<y\\>"
    ])
  })

  it("closes a fence only with a fence as long as its opener", () => {
    const markdown = ["````md", "```", "{inside}", "````", "{outside}"]
    assert.deepStrictEqual(escapeMdx(markdown.join("\n")).split("\n"), [
      "````md",
      "```",
      "{inside}",
      "````",
      "\\{outside\\}"
    ])
  })
})

describe("inlineCode", () => {
  it("wraps code that has backticks in a longer delimiter", () => {
    assert.strictEqual(inlineCode("a"), "`a`")
    assert.strictEqual(inlineCode("`0x${string}`"), "`` `0x${string}` ``")
  })
})

describe("codeBlock", () => {
  it("titles a block and outgrows fences inside it", () => {
    assert.strictEqual(
      codeBlock("ts", "const a = 1\n", "A \"title\""),
      "```ts title=\"A \\\"title\\\"\"\nconst a = 1\n```"
    )
    assert.strictEqual(codeBlock("md", "```ts\nx\n```"), "````md\n```ts\nx\n```\n````")
  })
})

describe("tableCell", () => {
  it("keeps a cell on one line and escapes its pipes, in code too", () => {
    assert.strictEqual(tableCell("a\n  b | `c | d` {e}"), "a b \\| `c \\| d` \\{e\\}")
  })
})

describe("kebabCase", () => {
  it("splits words and acronyms", () => {
    assert.strictEqual(kebabCase("KernelAccount"), "kernel-account")
    assert.strictEqual(kebabCase("ECDSASessionValidator"), "ecdsa-session-validator")
    assert.strictEqual(kebabCase("WebAuthnValidator"), "webauthn-validator")
    assert.strictEqual(kebabCase("PolicyViolationError"), "policy-violation-error")
  })
})

describe("frontmatter", () => {
  it("writes fields in order as JSON strings and leaves out undefined ones", () => {
    assert.strictEqual(
      frontmatter({ title: "A: b", summary: undefined, type: "reference" }),
      "---\ntitle: \"A: b\"\ntype: \"reference\"\n---"
    )
  })
})
