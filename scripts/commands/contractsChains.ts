import * as Arr from "effect/Array"
import * as Command from "effect/cli/Command"
import * as Flag from "effect/cli/Flag"
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import * as Option from "effect/Option"
import * as Predicate from "effect/Predicate"
import * as Result from "effect/Result"
import * as Schema from "effect/Schema"

import { forge, record, requireCleanSources, verify } from "../contracts/deployment.ts"
import * as Environment from "../contracts/environment.ts"
import type { Chain } from "../contracts/schema.ts"
import { chains, type ChainSelection, selectChains } from "../contracts/workspace.ts"
import { CheckFailed, SetupError } from "../errors.ts"

const selection = {
  slugs: Flag.String("chain").pipe(
    Flag.atLeast(0),
    Flag.withDescription("Chain slug from contracts/chains/chains.json (repeatable)")
  ),
  network: Flag.Literals("network", ["mainnet", "testnet"]).pipe(
    Flag.optional,
    Flag.withDescription("Every chain of one network")
  ),
  all: Flag.Boolean("all").pipe(Flag.withDefault(false), Flag.withDescription("Every chain")),
  rpcUrl: Flag.String("rpc-url").pipe(
    Flag.optional,
    Flag.withDescription(
      "RPC endpoint to use instead of the chain's configured one (one chain only)"
    )
  )
}

type SelectionFlags = ChainSelection & { readonly rpcUrl: Option.Option<string> }

const selectedChains = Effect.fn("contracts.selectedChains")(function*(
  flags: SelectionFlags,
  fallbackToAll: boolean
) {
  const available = yield* chains()
  const selected = yield* selectChains(available, flags, fallbackToAll)
  if (Option.isSome(flags.rpcUrl) && selected.length !== 1) {
    return yield* SetupError.make({ message: "--rpc-url needs exactly one chain" })
  }
  return selected
})

const failureMessage = (failure: unknown) => {
  if (Schema.is(CheckFailed)(failure)) return Arr.join(failure.problems, "\n")
  if (Predicate.hasProperty(failure, "message")) return String(failure.message)
  if (Predicate.hasProperty(failure, "output")) return String(failure.output)
  return String(failure)
}

const forEachChain = Effect.fnUntraced(function*<E, R>(
  command: string,
  selected: ReadonlyArray<Chain>,
  run: (chain: Chain) => Effect.Effect<unknown, E, R>
) {
  const failed: Array<string> = []
  for (const chain of selected) {
    yield* Console.log(`\n── ${chain.name} (${chain.id}) ──`)
    const outcome = yield* Effect.result(run(chain))
    if (Result.isFailure(outcome)) {
      yield* Console.error(failureMessage(outcome.failure))
      failed.push(chain.slug)
    }
  }
  if (failed.length > 0) {
    return yield* CheckFailed.make({
      check: command,
      problems: [`failed: ${Arr.join(failed, ", ")}`]
    })
  }
  return yield* Effect.void
})

const statusCommand = Command.make("status", selection, (flags) =>
  Effect.gen(function*() {
    const selected = yield* selectedChains(flags, true)
    yield* forge(["build"])
    yield* forEachChain("contracts status", selected, (chain) =>
      Effect.flatMap(Environment.rpcUrl(chain, flags.rpcUrl), (url) =>
        forge(["script", "script/Status.s.sol", "--rpc-url", url])))
  })).pipe(Command.withDescription("Pre-flight checks and deployment state per chain (read-only)"))

const deployCommand = Command.make("deploy", selection, (flags) =>
  Effect.gen(function*() {
    const selected = yield* selectedChains(flags, false)
    const account = yield* Environment.deployerAccount
    yield* requireCleanSources
    yield* forge(["build"])
    yield* forEachChain("contracts deploy", selected, (chain) =>
      Effect.gen(function*() {
        const url = yield* Environment.rpcUrl(chain, flags.rpcUrl)
        yield* forge([
          "script",
          "script/Deploy.s.sol",
          "--rpc-url",
          url,
          "--account",
          account,
          "--broadcast",
          ...(chain.gasEstimateMultiplier === undefined
            ? []
            : ["--gas-estimate-multiplier", String(chain.gasEstimateMultiplier)])
        ])
        yield* record(chain, url)
      }))
    // Explorers often take minutes to process a submission, so verification is its own step.
    yield* Console.log(`next: pnpm contracts:verify ${selected.map((chain) => `--chain ${chain.slug}`).join(" ")}`)
  })).pipe(
    Command.withDescription("Deploy missing contracts and record their provenance (verify separately)")
  )

const recordCommand = Command.make("record", selection, (flags) =>
  Effect.gen(function*() {
    const selected = yield* selectedChains(flags, false)
    yield* forge(["build"])
    yield* forEachChain("contracts record", selected, (chain) =>
      Effect.flatMap(Environment.rpcUrl(chain, flags.rpcUrl), (url) =>
        record(chain, url)))
  })).pipe(
    Command.withDescription("Write deployment records from the chain and the latest broadcast run")
  )

const verifyCommand = Command.make("verify", selection, (flags) =>
  Effect.gen(function*() {
    const selected = yield* selectedChains(flags, false)
    yield* forge(["build"])
    yield* forEachChain("contracts verify", selected, verify)
  })).pipe(Command.withDescription("Verify recorded contracts on Sourcify and Etherscan"))

/** `status`, `deploy`, `record` and `verify`: the per-chain deployment commands. */
export const chainCommands = [statusCommand, deployCommand, recordCommand, verifyCommand] as const
