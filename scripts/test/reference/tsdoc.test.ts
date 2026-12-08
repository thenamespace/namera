import { assert, describe, it } from "@effect/vitest"

import { parseTsDoc, tagValue } from "../../reference/tsdoc.ts"

const comment = (lines: ReadonlyArray<string>) =>
  ["/**", ...lines.map((line) => ` * ${line}`.trimEnd()), " */"].join("\n")

describe("parseTsDoc", () => {
  const doc = parseTsDoc(comment([
    "Builds a session from its signer, window and policies.",
    "",
    "Second paragraph of the summary.",
    "",
    "**When to use**",
    "",
    "When an agent needs one.",
    "",
    "**Details**",
    "",
    "- a list item with `code`",
    "",
    "**Gotchas**",
    "",
    "Throws `SessionError`.",
    "",
    "**Example** (A checkout agent)",
    "",
    "```ts import.meta.vitest",
    "import { Session } from \"@namera-ai/sdk\"",
    "",
    "/**",
    " * @since in an example is code",
    " */",
    "**not a heading**",
    "```",
    "",
    "@stability experimental",
    "@category constructors",
    "@since 2.0.0"
  ]))

  it("reads the summary up to the first section", () => {
    assert.strictEqual(
      doc.summary,
      "Builds a session from its signer, window and policies.\n\nSecond paragraph of the summary."
    )
  })

  it("reads the sections in order, without the examples", () => {
    assert.deepStrictEqual(doc.sections, [
      { heading: "When to use", body: "When an agent needs one." },
      { heading: "Details", body: "- a list item with `code`" },
      { heading: "Gotchas", body: "Throws `SessionError`." }
    ])
  })

  it("reads an example's title, language and code, where headings and tags are text", () => {
    assert.strictEqual(doc.examples.length, 1)
    const example = doc.examples[0]!
    assert.strictEqual(example.title, "A checkout agent")
    assert.strictEqual(example.language, "ts")
    assert.include(example.code, "@since in an example is code")
    assert.include(example.code, "**not a heading**")
    assert.isFalse(example.code.includes("```"))
  })

  it("reads block tags", () => {
    assert.strictEqual(tagValue(doc, "since"), "2.0.0")
    assert.strictEqual(tagValue(doc, "category"), "constructors")
    assert.strictEqual(tagValue(doc, "stability"), "experimental")
    assert.isUndefined(tagValue(doc, "deprecated"))
  })

  it("keeps a flag tag without text", () => {
    assert.deepStrictEqual(parseTsDoc(comment(["Hidden.", "", "@internal"])).tags["internal"], [""])
  })

  it("keeps an example section without a fence as prose", () => {
    const parsed = parseTsDoc(comment(["Summary.", "", "**Example** (Words only)", "", "Call it."]))
    assert.deepStrictEqual(parsed.examples, [])
    assert.deepStrictEqual(parsed.sections, [{ heading: "Example (Words only)", body: "Call it." }])
  })
})
