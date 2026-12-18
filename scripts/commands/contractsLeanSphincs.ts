import * as Command from "effect/cli/Command"
import * as Flag from "effect/cli/Flag"
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Path from "effect/Path"

import { contractsDir } from "../contracts/workspace.ts"
import { CheckFailed, SetupError } from "../errors.ts"
import { renderValidator, runtime } from "../leanSphincs/render.ts"

const sourceFile = "src/validators/LeanSphincsValidator.sol"

/**
 * Writes `LeanSphincsValidator.sol` from the generated runtime. With `check`, fails when the committed file is stale.
 */
export const leanSphincs = Effect.fn("contracts.leanSphincs")(
  function*(check: boolean) {
    const fs = yield* FileSystem.FileSystem
    const path = yield* Path.Path

    const code = runtime()
    const file = path.join(contractsDir, sourceFile)
    const expected = renderValidator(code)
    const actual = (yield* fs.exists(file)) ? yield* fs.readFileString(file) : undefined
    if (actual === expected) return yield* Console.log(`contracts lean-sphincs: up to date (${code.length} bytes)`)
    if (check) {
      return yield* CheckFailed.make({
        check: "contracts lean-sphincs --check",
        problems: [file, "run `node scripts/bin.ts contracts lean-sphincs` and commit the result"]
      })
    }
    yield* fs.writeFileString(file, expected)
    return yield* Console.log(`contracts lean-sphincs: wrote ${sourceFile} (${code.length} bytes)`)
  },
  Effect.catchTag("PlatformError", (cause) => SetupError.make({ message: String(cause) }))
)

/** `contracts lean-sphincs [--check]`. */
export const leanSphincsCommand = Command.make(
  "lean-sphincs",
  {
    check: Flag.Boolean("check").pipe(
      Flag.withDefault(false),
      Flag.withDescription("Fail when the committed source differs instead of writing it")
    )
  },
  ({ check }) => leanSphincs(check)
).pipe(Command.withDescription("Generate LeanSphincsValidator.sol from the assembled runtime"))
