import * as Command from "effect/cli/Command"
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import * as Path from "effect/Path"

import { chains } from "../contracts/workspace.ts"
import { SetupError } from "../errors.ts"
import { packageContracts } from "../reference/contracts.ts"
import { contractPages, sdkModules, sdkPages, solidityContracts, writePages } from "../reference/pages.ts"

/** Where the generated reference goes, relative to the repository root (git-ignored there). */
const referenceDir = "apps/web/content/docs/reference"

const run = Effect.fn("docsReference")(
  function*() {
    const path = yield* Path.Path

    // Imported here, not at the top: `contracts generate` rewrites this package and must run without it.
    const contractsModule = yield* Effect.tryPromise({
      try: () => import("@namera-ai/contracts"),
      catch: (cause) => SetupError.make({ message: `@namera-ai/contracts: ${String(cause)}` })
    })
    const chainNames = new Map((yield* chains()).map((chain) => [chain.id, chain.name]))

    const modules = yield* sdkModules(path.resolve("packages/sdk/src"))
    const contracts = packageContracts(contractsModule)
    const pages = [
      ...sdkPages(modules),
      ...(yield* contractPages({
        contracts,
        sources: yield* solidityContracts(path.resolve("contracts/src")),
        out: path.resolve("contracts/out"),
        chainName: (chainId) => chainNames.get(chainId)
      }))
    ]
    yield* writePages(path.resolve(referenceDir), pages)

    yield* Console.log(
      `docs-reference: wrote ${modules.length} SDK modules and ${contracts.length} contracts to ${referenceDir}`
    )
  },
  Effect.catchTag("PlatformError", (cause) => SetupError.make({ message: String(cause) }))
)

export const docsReference = Command.make("docs-reference", {}, () => run()).pipe(
  Command.withDescription(
    "Generate the API reference of the docs (apps/web) from the SDK's TSDoc and the contracts' ABIs and NatSpec"
  )
)
