import * as Arr from "effect/Array"
import * as Command from "effect/cli/Command"
import * as Flag from "effect/cli/Flag"
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"
import { globSync } from "glob"

import { generate } from "../aiDocs/generate.ts"
import { CheckFailed, SetupError } from "../errors.ts"

/** Folders whose files are all generated: a file there that the generator no longer writes is stale. */
const generatedDirs = ["ai-docs/guides", "ai-docs/reference"]

const sdkDir = "packages/sdk"

/**
 * Writes the generated docs, or with `check` fails when any is missing, out of date or stale. With `pack`, it copies
 * a fresh generation and the hand-written sources into `packages/sdk`: `ai-docs/`, and `LLMS.md` as `AGENTS.md` and
 * `CLAUDE.md`. Packing generates instead of copying the committed files because the release strips `@internal` from
 * the sources first; `--check` in CI keeps the committed files equal to a fresh generation.
 */
export const run = Effect.fn("aiDocs")(
  function*(root: string, options: { readonly check: boolean; readonly pack: boolean }) {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path
    const files = yield* generate(root)
    const write = Effect.fnUntraced(function*(target: string, content: string) {
      yield* fs.makeDirectory(path.dirname(target), { recursive: true })
      yield* fs.writeFileString(target, content)
    })

    if (options.pack) {
      const output = path.join(root, sdkDir, "ai-docs")
      yield* fs.remove(output, { recursive: true, force: true })
      const shipped = new Map(files)
      for (const file of globSync("src/**/*.{md,ts}", { cwd: path.join(root, "ai-docs"), posix: true })) {
        const key = `ai-docs/${file}`
        if (!shipped.has(key)) shipped.set(key, yield* fs.readFileString(path.join(root, key)))
      }
      for (const [file, content] of shipped) {
        if (file === "LLMS.md") {
          for (const name of ["AGENTS.md", "CLAUDE.md"]) yield* write(path.join(root, sdkDir, name), content)
        } else {
          yield* write(path.join(root, sdkDir, file), content)
        }
      }
      return yield* Console.log(`ai-docgen: packed ${shipped.size} files into ${sdkDir}`)
    }

    const existing = Arr.flatMap(
      generatedDirs,
      (dir) => Arr.map(globSync("**/*.md", { cwd: path.join(root, dir), posix: true }), (file) => `${dir}/${file}`)
    )
    const stale = Arr.filter(existing, (file) => !files.has(file))
    if (options.check) {
      const problems: Array<string> = Arr.map(stale, (file) => `${file} is stale. Run pnpm ai-docgen`)
      for (const [file, content] of files) {
        const target = path.join(root, file)
        if (!(yield* fs.exists(target)) || (yield* fs.readFileString(target)) !== content) {
          problems.push(`${file} is missing or out of date. Run pnpm ai-docgen`)
        }
      }
      if (problems.length > 0) return yield* CheckFailed.make({ check: "ai-docgen", problems })
    } else {
      for (const file of stale) yield* fs.remove(path.join(root, file))
      for (const [file, content] of files) yield* write(path.join(root, file), content)
    }
    yield* Console.log(`ai-docgen: ok (${files.size} files)`)
  },
  Effect.catchTag("PlatformError", (cause) => SetupError.make({ message: String(cause) })),
  Effect.catchTag("SchemaError", (cause) => SetupError.make({ message: String(cause) }))
)

export const aiDocs = Command.make("ai-docgen", {
  check: Flag.Boolean("check").pipe(
    Flag.withDefault(false),
    Flag.withDescription("Fail when a generated file is missing, out of date or stale, instead of writing it")
  ),
  pack: Flag.Boolean("pack").pipe(
    Flag.withDefault(false),
    Flag.withDescription("Copy a fresh generation and the hand-written docs into packages/sdk")
  )
}, (options) => run(process.cwd(), options)).pipe(
  Command.withDescription("Generate the docs for coding agents (ai-docs/, LLMS.md) and ship them in @namera-ai/sdk")
)
