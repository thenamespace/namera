import * as Command from "effect/cli/Command"
import * as Flag from "effect/cli/Flag"
import * as Config from "effect/Config"
import * as ConfigProvider from "effect/ConfigProvider"
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Option from "effect/Option"
import * as Path from "effect/Path"

import { CheckFailed, SetupError, ToolFailed } from "../errors.ts"
import { applyPlan, type Step, STEPS } from "../posthog/apply.ts"
import { plan, planDocument, planSummary, selectDashboard } from "../posthog/plan.ts"
import { MANUAL_STEPS } from "../posthog/project.ts"
import { stateFile } from "../posthog/state.ts"
import { validatePlan } from "../posthog/validate.ts"

const POSTHOG_DIR = "scripts/posthog"

/** The process environment, then `file` (a dotenv file) when it exists. */
const configFrom = Effect.fn("posthog.configFrom")(function*(file: string) {
  const fs = yield* FileSystem.FileSystem
  const env = ConfigProvider.fromEnv()
  if (!(yield* fs.exists(file))) return env
  return ConfigProvider.orElse(env, ConfigProvider.fromDotEnvContents(yield* fs.readFileString(file)))
})

const flags = {
  dryRun: Flag.Boolean("dry-run").pipe(
    Flag.withDefault(false),
    Flag.withDescription("Validate and write the plan to scripts/posthog/.out/plan.json; no network, no keys")
  ),
  only: Flag.Literals("only", STEPS).pipe(
    Flag.atLeast(0),
    Flag.withDescription("Run only this step (repeatable): project, actions, cohorts, dashboards, definitions")
  ),
  dashboard: Flag.String("dashboard").pipe(
    Flag.optional,
    Flag.withDescription("Apply only the dashboard with this key")
  ),
  check: Flag.Boolean("check").pipe(
    Flag.withDefault(false),
    Flag.withDescription("Afterwards, run every insight's query on PostHog to prove it executes")
  ),
  envFile: Flag.String("env-file").pipe(
    Flag.withDefault("apps/web/.env.local"),
    Flag.withDescription("Dotenv file with the PostHog keys; the process environment wins")
  )
}

const run = Effect.fn("posthog.apply")(function*(options: {
  readonly dryRun: boolean
  readonly only: ReadonlyArray<Step>
  readonly dashboard: Option.Option<string>
  readonly check: boolean
  readonly envFile: string
}) {
  const path = yield* Path.Path
  const fs = yield* FileSystem.FileSystem

  const problems = validatePlan(plan)
  if (problems.length > 0) return yield* CheckFailed.make({ check: "posthog plan", problems })
  const selected = selectDashboard(plan, Option.getOrUndefined(options.dashboard))
  if (selected === undefined) {
    return yield* SetupError.make({
      message: `No dashboard "${Option.getOrElse(options.dashboard, () => "")}"; keys: ` +
        plan.dashboards.map((dashboard) => dashboard.key).join(", ")
    })
  }
  const steps = new Set<Step>(options.only.length === 0 ? STEPS : options.only)

  if (options.dryRun) {
    const out = path.join(POSTHOG_DIR, ".out", "plan.json")
    yield* fs.makeDirectory(path.dirname(out), { recursive: true })
    yield* fs.writeFileString(out, `${JSON.stringify(planDocument(selected), null, 2)}\n`)
    yield* Console.log(`posthog plan ok: ${planSummary(selected).join("\n")}`)
    yield* Console.log(`Steps: ${[...steps].join(", ")}${options.check ? " (and --check, live only)" : ""}`)
    yield* Console.log(`Wrote ${out}`)
    return
  }

  const config = yield* Config.all({
    key: Config.Redacted("POSTHOG_PERSONAL_API_KEY"),
    projectId: Config.String("POSTHOG_PROJECT_ID"),
    host: Config.String("POSTHOG_APP_HOST").pipe(Config.withDefault("https://eu.posthog.com")),
    projectKey: Config.Redacted("VITE_POSTHOG_KEY")
  }).parse(yield* configFrom(options.envFile)).pipe(
    Effect.mapError(() =>
      SetupError.make({
        message: "Set POSTHOG_PERSONAL_API_KEY, POSTHOG_PROJECT_ID and VITE_POSTHOG_KEY (and POSTHOG_APP_HOST " +
          `when not https://eu.posthog.com) in the environment or ${options.envFile}, or use --dry-run.`
      })
    )
  )

  const report = yield* applyPlan({ host: config.host, projectId: config.projectId, key: config.key }, selected, {
    steps,
    check: options.check,
    stateFile: stateFile(path.join(POSTHOG_DIR, ".state"), config.host, config.projectId),
    projectKey: config.projectKey
  }).pipe(
    Effect.catchTag(
      "PostHogFailed",
      (error) =>
        Effect.fail(
          ToolFailed.make({
            tool: "posthog",
            output: `${error.method} ${error.path}: ${error.status} ${error.message}`
          })
        )
    )
  )

  yield* Console.log(
    `\nposthog: ${report.project}: ${report.created} created, ${report.updated} updated, ` +
      `${report.unchanged} unchanged, ${report.failures.length} failed`
  )
  if (report.missing.length > 0) {
    yield* Console.log(`Not ingested yet (re-run --only definitions later): ${report.missing.join(", ")}`)
  }
  if (steps.has("project")) {
    yield* Console.log("\nBy hand in PostHog:")
    for (const step of MANUAL_STEPS) yield* Console.log(`  - ${step}`)
  }
  if (report.failures.length > 0) return yield* CheckFailed.make({ check: "posthog apply", problems: report.failures })
})

const apply = Command.make("apply", flags).pipe(
  Command.withDescription(
    "Create or update namera.ai's PostHog settings, actions, cohorts, dashboards and definitions"
  ),
  Command.withHandler(run)
)

export const posthogCommand = Command.make("posthog").pipe(
  Command.withDescription("namera.ai's PostHog analytics as code"),
  Command.withSubcommands([apply])
)
