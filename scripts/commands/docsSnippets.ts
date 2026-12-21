import * as Argument from "effect/cli/Argument"
import * as Command from "effect/cli/Command"
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"

import { CheckFailed, SetupError } from "../errors.ts"
import { Tools } from "../services/Tools.ts"
import { extractSnippets, mapDiagnostics, moduleSource, type Snippet, snippetPaths } from "../snippets/extract.ts"

// One folder per run, so runs at the same time never share files. It sits inside the ai-docs workspace so imports
// resolve as in a consumer project: @namera-ai/sdk, viem and effect from its dependencies.
const workspace = `ai-docs/tmp/docs-snippets/run-${process.pid}`
// Files a page's blocks import without defining them on the page (`./account.ts`), as the defining guides write them.
const fixtures = "ai-docs/fixtures"
const defaults = ["LLMS.md", "ai-docs/guides", "ai-docs/src", "skills", "packages/sdk/README.md"]

/** Every Markdown file under the given files and directories, relative to the repository root. */
const markdownFiles = Effect.fnUntraced(function*(paths: ReadonlyArray<string>) {
  const fs = yield* FileSystem.FileSystem
  const path = yield* Path.Path
  const files: Array<string> = []
  for (const entry of paths) {
    const info = yield* fs.stat(entry)
    if (info.type !== "Directory") {
      files.push(entry)
      continue
    }
    for (const file of yield* fs.readDirectory(entry, { recursive: true })) {
      if (file.endsWith(".md") && !file.includes("node_modules")) {
        files.push(path.join(entry, file).split(path.sep).join("/"))
      }
    }
  }
  return files.sort()
})

const tsconfig = {
  extends: "../../../tsconfig.json",
  include: ["./**/*.ts"],
  compilerOptions: { noUnusedLocals: false, noUnusedParameters: false }
}

/** `node scripts/bin.ts docs-snippets [paths…]`: type-checks every TypeScript block of the docs for agents. */
export const docsSnippets = Command.make("docs-snippets", {
  paths: Argument.String("paths").pipe(Argument.variadic())
}, ({ paths }) =>
  Effect.gen(function*() {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path
    const tools = yield* Tools
    const files = yield* markdownFiles(paths.length === 0 ? defaults : paths)
    const snippets: Array<Snippet> = []
    for (const file of files) snippets.push(...extractSnippets(file, yield* fs.readFileString(file)))

    yield* fs.makeDirectory(workspace, { recursive: true })
    const generated = new Map<string, Snippet>()
    const targets = snippetPaths(snippets)
    for (const [index, snippet] of snippets.entries()) {
      const target = path.join(workspace, targets[index]!)
      generated.set(targets[index]!, snippet)
      yield* fs.makeDirectory(path.dirname(target), { recursive: true })
      yield* fs.writeFileString(target, moduleSource(snippet))
    }
    // A fixture joins a page only when one of the page's files imports it (and so on, for the fixtures' own imports),
    // so a page that defines its own `account.ts` keeps it.
    const shared = new Set((yield* fs.readDirectory(fixtures)).filter((file) => file.endsWith(".ts")))
    for (const page of new Set(targets.map((target) => target.split("/")[0]!))) {
      const dir = path.join(workspace, page)
      let added = true
      while (added) {
        added = false
        const files = (yield* fs.readDirectory(dir, { recursive: true })).filter((file) => file.endsWith(".ts"))
        for (const file of files) {
          const source = yield* fs.readFileString(path.join(dir, file))
          for (const [, name] of source.matchAll(/from "\.\/([\w-]+\.ts)"/g)) {
            if (!shared.has(name!) || (yield* fs.exists(path.join(dir, name!)))) continue
            yield* fs.copyFile(path.join(fixtures, name!), path.join(dir, name!))
            added = true
          }
        }
      }
    }
    yield* fs.writeFileString(path.join(workspace, "tsconfig.json"), JSON.stringify(tsconfig, null, 2))

    const output = yield* tools.run("pnpm", ["exec", "tsc", "-p", path.join(workspace, "tsconfig.json")], {
      acceptExitCodes: [0, 1, 2]
    }).pipe(Effect.ensuring(Effect.ignore(fs.remove(workspace, { recursive: true }))))
    const problems = mapDiagnostics(output, generated)
    if (problems.length > 0) return yield* CheckFailed.make({ check: "docs-snippets", problems })
    yield* Console.log(`docs-snippets: ok (${snippets.length} blocks in ${files.length} files)`)
  }).pipe(Effect.catchTag("PlatformError", (cause) => SetupError.make({ message: String(cause) })))).pipe(
    Command.withDescription("Type-check the TypeScript blocks of LLMS.md, ai-docs and the skills")
  )
