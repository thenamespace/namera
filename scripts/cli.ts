import * as Command from "effect/cli/Command"

import { apiSnapshot } from "./commands/apiSnapshot.ts"
import { bundleSize } from "./commands/bundleSize.ts"
import { ciBudget } from "./commands/ciBudget.ts"
import { circular } from "./commands/circular.ts"
import { clean } from "./commands/clean.ts"
import { codegenCommand } from "./commands/codegen.ts"
import { contractsCommand } from "./commands/contracts.ts"
import { devnetCommand } from "./commands/devnet.ts"
import { distTypes } from "./commands/distTypes.ts"
import { docsReference } from "./commands/docsReference.ts"
import { lint } from "./commands/lint.ts"
import { oxPin } from "./commands/oxPin.ts"
import { packCheck } from "./commands/packCheck.ts"
import { posthogCommand } from "./commands/posthog.ts"
import { releaseCommand } from "./commands/release.ts"
import { testShards } from "./commands/testShards.ts"
import { typeCost } from "./commands/typeCost.ts"

/** `node scripts/bin.ts <command>`: the repository's tooling, run from the repository root. */
export const cli = Command.make("scripts").pipe(
  Command.withDescription("Repository tooling for namera, run from the repository root"),
  Command.withSubcommands([
    apiSnapshot,
    bundleSize,
    ciBudget,
    circular,
    clean,
    codegenCommand,
    contractsCommand,
    devnetCommand,
    distTypes,
    docsReference,
    lint,
    oxPin,
    packCheck,
    posthogCommand,
    releaseCommand,
    testShards,
    typeCost
  ])
)
