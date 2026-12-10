import { Console, Effect } from "effect"
import { Argument, Command, Flag } from "effect/cli"
import { globSync } from "glob"

import { assignShards, durationsOf } from "../ci/testShards.ts"
import { SetupError } from "../errors.ts"

const run = Effect.fn("testShards")(
  function*(options: {
    readonly shard: string
    readonly durations: string
    readonly patterns: ReadonlyArray<string>
  }) {
    const match = /^(\d+)\/(\d+)$/.exec(options.shard)
    const [index, count] = match === null ? [0, 0] : [Number(match[1]), Number(match[2])]
    if (index < 1 || index > count) {
      return yield* SetupError.make({ message: `--shard must be <index>/<count>, got ${options.shard}` })
    }

    const reports = globSync(`${options.durations}/*.json`, { posix: true })
    const durations = new Map<string, number>()
    for (const report of reports) {
      for (const [file, duration] of yield* durationsOf(report, process.cwd())) durations.set(file, duration)
    }
    const files = globSync([...options.patterns], { posix: true }).sort()
    yield* Console.log(assignShards(files, durations, count)[index - 1]!.join("\n"))
  },
  Effect.catchTags({
    PlatformError: (cause) => SetupError.make({ message: String(cause) }),
    SchemaError: (cause) => SetupError.make({ message: String(cause) })
  })
)

/** `test-shards --shard 2/3 [--durations <folder>] <pattern>...`: the shard's test files, one per line. */
export const testShards = Command.make("test-shards", {
  shard: Flag.String("shard").pipe(Flag.withDescription("The shard to print, as <index>/<count> (1-based)")),
  durations: Flag.String("durations").pipe(
    Flag.withDefault("tmp/test-durations"),
    Flag.withDescription("A folder of Vitest JSON reports from main; without any, every file counts the same")
  ),
  patterns: Argument.String("pattern").pipe(
    Argument.variadic({ min: 1 }),
    Argument.withDescription("Globs of test files")
  )
}, run).pipe(Command.withDescription("Print one CI shard's test files, balanced by their recorded durations"))
