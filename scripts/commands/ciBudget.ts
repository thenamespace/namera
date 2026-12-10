import { Console, Effect, Schema } from "effect"
import { Command, Flag } from "effect/cli"

import { overBudget, percentile } from "../ci/budget.ts"
import { CheckFailed, SetupError } from "../errors.ts"
import { Tools } from "../services/Tools.ts"

const Runs = Schema.fromJsonString(Schema.Array(Schema.Struct({ createdAt: Schema.String, updatedAt: Schema.String })))

const run = Effect.fn("ciBudget")(function*(options: {
  readonly workflow: string
  readonly branch: string
  readonly runs: number
  readonly p50: number
  readonly p95: number
}) {
  const tools = yield* Tools
  const output = yield* tools.run("gh", [
    "run",
    "list",
    "--workflow",
    options.workflow,
    "--branch",
    options.branch,
    "--status",
    "success",
    "--limit",
    String(options.runs),
    "--json",
    "createdAt,updatedAt"
  ])
  const runs = yield* Schema.decodeUnknownEffect(Runs)(output).pipe(
    Effect.mapError((cause) => SetupError.make({ message: `gh run list: ${String(cause)}` }))
  )
  const problems = overBudget(runs, options)
  if (problems.length > 0) return yield* CheckFailed.make({ check: "ci-budget", problems })
  const walls = runs.map((entry) => (Date.parse(entry.updatedAt) - Date.parse(entry.createdAt)) / 60_000)
  yield* Console.log(
    `ci-budget: ok (${runs.length} runs, p50 ${percentile(walls, 50).toFixed(1)} min, p95 ${
      percentile(walls, 95).toFixed(1)
    } min)`
  )
})

/** `ci-budget`: fails when recent successful runs of a workflow are over their wall time budget. */
export const ciBudget = Command.make("ci-budget", {
  workflow: Flag.String("workflow").pipe(Flag.withDefault("ci.yml"), Flag.withDescription("The workflow file")),
  branch: Flag.String("branch").pipe(Flag.withDefault("main"), Flag.withDescription("The branch whose runs count")),
  runs: Flag.Int("runs").pipe(Flag.withDefault(20), Flag.withDescription("How many recent successful runs")),
  p50: Flag.Int("p50").pipe(Flag.withDefault(10), Flag.withDescription("The median wall time budget, minutes")),
  p95: Flag.Int("p95").pipe(Flag.withDefault(15), Flag.withDescription("The p95 wall time budget, minutes"))
}, (options) => run(options).pipe(Effect.provide(Tools.layer))).pipe(
  Command.withDescription("Fail when a workflow's recent runs are over their wall time budget")
)
