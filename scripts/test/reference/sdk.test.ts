import { NodeServices } from "@effect/platform-node"
import { assert, describe, it } from "@effect/vitest"
import { Effect, FileSystem, Path } from "effect"

import { sdkModules, sdkPages, writePages } from "../../reference/pages.ts"
import { renderModulePage } from "../../reference/sdkPage.ts"

const thing = `/**
 * Things: what they are.
 *
 * More about things.
 *
 * @since 2.0.0
 */
import * as internal from "./internal/thing.ts"

/**
 * Makes a thing.
 *
 * **Gotchas**
 *
 * Throws on a {bad} <input>.
 *
 * **Example** (Making one)
 *
 * \`\`\`ts import.meta.vitest
 * import { Thing } from "@namera-ai/sdk"
 *
 * Thing.make({ size: 1 }) // => { size: 1 }
 * \`\`\`
 *
 * @stability experimental
 * @category constructors
 * @since 2.0.0
 */
export function make(options: make.Options): Thing
export function make(options: make.Options, count: number): ReadonlyArray<Thing>
export function make(options: make.Options, count?: number): Thing | ReadonlyArray<Thing> {
  return count === undefined ? internal.make(options) : []
}

/**
 * Types of \`Thing.make\`.
 *
 * @since 2.0.0
 */
export declare namespace make {
  /**
   * The size of the thing.
   *
   * @category utility types
   * @since 2.0.0
   */
  export interface Options {
    /** How big, in \`units\`. */
    readonly size: number
    readonly label?: string | undefined
  }
}

/**
 * A thing.
 *
 * @stability stable
 * @category models
 * @since 2.0.0
 */
export interface Thing {
  readonly size: number
}

/**
 * Checks whether a value is a thing.
 *
 * @stability experimental
 * @category guards
 * @since 2.0.0
 */
export const isThing = (u: unknown, strict: boolean = false): u is Thing => strict && typeof u === "object"

/**
 * The thing failed.
 *
 * @stability experimental
 * @category errors
 * @since 2.0.0
 */
export class ThingError extends Error {
  readonly reason: string = "x"
  #secret = 1
  private hidden(): void {}
  get hint(): string {
    return "Fix it."
  }
}

/**
 * Not for users.
 *
 * @internal
 */
export const secret = 1

export const undocumented = 2
`

describe("SDK reference", () => {
  it.effect("reads each module once from the barrels, prefixing a taken slug with its entry", () =>
    Effect.gen(function*() {
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const src = yield* fs.makeTempDirectoryScoped({ prefix: "reference-sdk-" })
      const files = {
        "index.ts": "export * as Thing from \"./Thing.ts\"\nexport * as ThingError from \"./ThingError.ts\"\n",
        "Thing.ts": thing,
        "ThingError.ts": "/**\n * Failures of things.\n *\n * @since 2.0.0\n */\n",
        "accounts/index.ts": "export * as Thing from \"../Thing.ts\"\n",
        "node/index.ts": "export * as Thing from \"./Thing.ts\"\n",
        "node/Thing.ts": "/**\n * Things on Node.\n *\n * @since 2.0.0\n */\n"
      }
      for (const [file, text] of Object.entries(files)) {
        yield* fs.makeDirectory(path.dirname(path.join(src, file)), { recursive: true })
        yield* fs.writeFileString(path.join(src, file), text)
      }

      const modules = yield* sdkModules(src)

      assert.deepStrictEqual(modules.map(({ name, slug, title, entry }) => [name, slug, title, entry]), [
        ["Thing", "thing", "Thing", "@namera-ai/sdk"],
        ["ThingError", "thing-error", "ThingError", "@namera-ai/sdk"],
        ["Thing", "node-thing", "Thing (node)", "@namera-ai/sdk/node"]
      ])
      const meta = JSON.parse(sdkPages(modules).find((page) => page.file === "sdk/meta.json")!.content)
      assert.deepStrictEqual(meta.pages, ["---Errors---", "thing-error", "---Other---", "thing", "node-thing"])
      assert.strictEqual(meta.root, true)
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)))

  it.effect("renders a module's exports by category, with badges, prose, signatures, examples and namespace types", () =>
    Effect.gen(function*() {
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const src = yield* fs.makeTempDirectoryScoped({ prefix: "reference-sdk-" })
      yield* fs.writeFileString(path.join(src, "index.ts"), "export * as Thing from \"./Thing.ts\"\n")
      yield* fs.writeFileString(path.join(src, "Thing.ts"), thing)

      const page = renderModulePage((yield* sdkModules(src))[0]!)

      assert.isTrue(
        page.startsWith("---\ntitle: \"Thing\"\ndescription: \"Things: what they are.\"\ntype: \"reference\"\n---\n")
      )
      assert.include(page, "More about things.")
      assert.include(page, "```ts\nimport { Thing } from \"@namera-ai/sdk\"\n```")
      const order = [
        "## Constructors [#constructors]",
        "### make [#make]",
        "## Models",
        "### Thing [#thing]",
        "## Guards",
        "## Errors"
      ]
      const positions = order.map((text) => page.indexOf(text))
      assert.deepStrictEqual(positions, [...positions].sort((a, b) => a - b))
      assert.isFalse(positions.includes(-1))

      assert.include(page, "`Since 2.0.0` `Experimental`")
      assert.include(page, "**Gotchas**\n\nThrows on a \\{bad\\} \\<input\\>.")
      assert.include(
        page,
        "```ts\nexport function make(options: make.Options): Thing\nexport function make(options: make.Options, count: number): ReadonlyArray<Thing>\n```"
      )
      assert.include(page, "```ts title=\"Making one\"\nimport { Thing } from \"@namera-ai/sdk\"\n")
      assert.include(page, "#### `make.Options` [#make-options]")
      assert.include(page, "| `size` | `number` | How big, in `units`. |")
      assert.include(page, "| `label?` | `string \\| undefined` |  |")
      assert.include(page, "export declare const isThing: (u: unknown, strict?: boolean) => u is Thing")
      assert.include(
        page,
        "export class ThingError extends Error {\n  readonly reason: string\n  get hint(): string\n}"
      )
      assert.notInclude(page, "secret")
      assert.notInclude(page, "hidden")
      assert.notInclude(page, "undocumented")
      assert.notInclude(page, "return ")
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)))

  it.effect("replaces the generated folders and keeps the hand-written index", () =>
    Effect.gen(function*() {
      const fs = yield* FileSystem.FileSystem
      const path = yield* Path.Path
      const dir = yield* fs.makeTempDirectoryScoped({ prefix: "reference-out-" })
      yield* fs.makeDirectory(path.join(dir, "sdk"), { recursive: true })
      yield* fs.writeFileString(path.join(dir, "sdk", "removed.mdx"), "stale")
      yield* fs.writeFileString(path.join(dir, "index.mdx"), "index")
      yield* fs.writeFileString(path.join(dir, "meta.json"), "{}")

      yield* writePages(dir, [{ file: "sdk/thing.mdx", content: "thing" }, {
        file: "contracts/meta.json",
        content: "{}"
      }])

      assert.isFalse(yield* fs.exists(path.join(dir, "sdk", "removed.mdx")))
      assert.strictEqual(yield* fs.readFileString(path.join(dir, "sdk", "thing.mdx")), "thing")
      assert.isTrue(yield* fs.exists(path.join(dir, "contracts", "meta.json")))
      assert.strictEqual(yield* fs.readFileString(path.join(dir, "index.mdx")), "index")
      assert.strictEqual(yield* fs.readFileString(path.join(dir, "meta.json")), "{}")
    }).pipe(Effect.scoped, Effect.provide(NodeServices.layer)))
})
