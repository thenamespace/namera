/*
 * The live run: checks the project, then makes it match the plan in dependency order (settings, actions, cohorts,
 * dashboards with their insights and layout, definitions), writing only what differs. Objects are found by the id in
 * the state file, then by exact name among the ones this command owns, and only then created; nothing is deleted.
 * One object failing is recorded and the run carries on.
 */
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import type * as HttpClient from "effect/http/HttpClient"
import * as Redacted from "effect/Redacted"
import * as Result from "effect/Result"

import { CheckFailed, PostHogFailed } from "../errors.ts"
import type { PostHogApi, Row } from "./api.ts"
import { call, callRow, list } from "./api.ts"
import type { DashboardDef, LiveTile } from "./dashboard.ts"
import { insightsOf, planTiles, tilePatches } from "./dashboard.ts"
import { eventDefinitions, propertyDefinitions } from "./definitions.ts"
import type { Plan } from "./plan.ts"
import { isOwned, ownedDescription, ownedName } from "./plan.ts"
import { matches, settingsPatch } from "./project.ts"
import type { State } from "./state.ts"
import { findOwned, readState, resolveRefs, upsertTarget, writeState } from "./state.ts"

export const STEPS = ["project", "actions", "cohorts", "dashboards", "definitions"] as const
export type Step = (typeof STEPS)[number]

export interface ApplyOptions {
  readonly steps: ReadonlySet<Step>
  /** Run every insight's query on PostHog afterwards. */
  readonly check: boolean
  readonly stateFile: string
  /** The project API key the site sends with: the project must be the one it belongs to. */
  readonly projectKey: Redacted.Redacted<string>
}

export interface ApplyReport {
  readonly project: string
  readonly created: number
  readonly updated: number
  readonly unchanged: number
  readonly failures: ReadonlyArray<string>
  /** Definitions PostHog has not ingested yet. */
  readonly missing: ReadonlyArray<string>
}

/** The project `api` points at, refusing any other than the one `projectKey` sends to. */
export const verifyProject = Effect.fn("posthog.verifyProject")(function*(
  api: PostHogApi,
  projectKey: Redacted.Redacted<string>
) {
  const project = yield* callRow(api, "GET", "")
  if (project["api_token"] !== Redacted.value(projectKey)) {
    return yield* CheckFailed.make({
      check: "posthog apply",
      problems: [
        `Project ${api.projectId} (${String(project["name"])}) is not the project VITE_POSTHOG_KEY sends to: ` +
        "check POSTHOG_PROJECT_ID and POSTHOG_APP_HOST."
      ]
    })
  }
  return project
})

const describeFailure = (error: unknown): string =>
  error instanceof PostHogFailed ? `${error.method} ${error.path}: ${error.status} ${error.message}` : String(error)

export const applyPlan = Effect.fn("posthog.applyPlan")(function*(api: PostHogApi, plan: Plan, options: ApplyOptions) {
  const project = yield* verifyProject(api, options.projectKey)
  yield* Console.log(`posthog: project ${String(project["name"])} (${api.projectId}) on ${api.host}`)

  const state: State = yield* readState(options.stateFile)
  const counts = { created: 0, updated: 0, unchanged: 0 }
  const failures: Array<string> = []
  const missing: Array<string> = []
  const save = writeState(options.stateFile, state)

  /** Runs one object's writes, recording a failure instead of stopping the run. */
  const attempt = <A, E, R>(label: string, effect: Effect.Effect<A, E, R>) =>
    Effect.result(effect).pipe(Effect.flatMap((outcome) => {
      if (Result.isSuccess(outcome)) return Effect.succeed(outcome.success)
      failures.push(`${label}: ${describeFailure(outcome.failure)}`)
      return Console.log(`  failed ${label}`).pipe(Effect.as(undefined))
    }))

  const resolved = (value: unknown): Effect.Effect<unknown, CheckFailed> =>
    Result.match(resolveRefs(value, state), {
      onSuccess: Effect.succeed,
      onFailure: (refs) =>
        Effect.fail(CheckFailed.make({ check: "posthog references", problems: refs.map((ref) => `no id for ${ref}`) }))
    })

  /**
   * PATCHes the stored or name-matched object (skipping it when `live` shows it already matches), else POSTs it, and
   * stores its id. A stored id PostHog no longer has (404, or absent from `live`) falls back to the name.
   */
  const upsert = Effect.fnUntraced(function*(target: {
    readonly path: string
    readonly ids: Record<string, number>
    readonly key: string
    readonly body: Readonly<Record<string, unknown>>
    readonly findNamed: Effect.Effect<number | undefined, PostHogFailed, HttpClient.HttpClient>
    readonly live?: ((id: number) => Row | undefined) | undefined
  }) {
    let storedId: number | undefined = target.ids[target.key]
    while (true) {
      const next = upsertTarget(storedId, storedId === undefined ? yield* target.findNamed : undefined)
      if (next._tag === "Create") {
        const row = yield* callRow(api, "POST", target.path, target.body)
        target.ids[target.key] = row.id
        counts.created++
        yield* save
        return row.id
      }

      const current = target.live?.(next.id)
      // A stored id missing from the live list was deleted in PostHog: find or create it again.
      if (target.live !== undefined && current === undefined && next.from === "state") {
        storedId = undefined
        continue
      }
      if (current !== undefined && matches(target.body, current)) {
        target.ids[target.key] = next.id
        counts.unchanged++
        yield* save
        return next.id
      }
      const patched = yield* call(api, "PATCH", `${target.path}${next.id}/`, target.body).pipe(
        Effect.as(true),
        Effect.catchTag(
          "PostHogFailed",
          (error) => error.status === 404 && next.from === "state" ? Effect.succeed(false) : Effect.fail(error)
        )
      )
      if (patched) {
        target.ids[target.key] = next.id
        counts.updated++
        yield* save
        return next.id
      }
      storedId = undefined
    }
  })

  const syncList = Effect.fnUntraced(function*(
    kind: "actions" | "cohorts",
    specs: ReadonlyArray<{ readonly key: string; readonly body: Readonly<Record<string, unknown>> }>
  ) {
    yield* Console.log(kind === "actions" ? "Actions" : "Cohorts")
    const rows = yield* list(api, `${kind}/`)
    const live = rows.filter((row) => row["deleted"] !== true)
    for (const spec of specs) {
      yield* attempt(
        `${kind} ${spec.key}`,
        Effect.gen(function*() {
          const body = yield* resolved(spec.body)
          yield* upsert({
            path: `${kind}/`,
            ids: state[kind],
            key: spec.key,
            body: body as Readonly<Record<string, unknown>>,
            findNamed: Effect.succeed(findOwned(live, String(spec.body["name"]), isOwned)),
            live: (id) => live.find((row) => row.id === id)
          })
        })
      )
    }
  })

  const findInsight = (name: string) =>
    list(api, `insights/?saved=true&search=${encodeURIComponent(name)}`).pipe(
      Effect.map((rows) => findOwned(rows, name, isOwned))
    )

  const syncLayout = Effect.fnUntraced(function*(dashboard: DashboardDef, dashboardId: number) {
    const planned = planTiles(dashboard)
    const textKey = (key: string) => `${dashboard.key}/${key}`
    const current = yield* callRow(api, "GET", `dashboards/${dashboardId}/`)
    const live = (current["tiles"] ?? []) as ReadonlyArray<LiveTile>
    const patches = tilePatches(planned, live, {
      insight: (key) => state.insights[`${dashboard.key}/${key}`],
      text: (key) => state.texts[textKey(key)]
    })
    const updated = yield* callRow(api, "PATCH", `dashboards/${dashboardId}/`, { tiles: patches })

    // Header tiles this PATCH created are recognised by their body, unique within a dashboard.
    const tiles = (updated["tiles"] ?? []) as ReadonlyArray<LiveTile>
    const known = new Set(Object.values(state.texts))
    for (const tile of planned) {
      if (tile.kind !== "text" || state.texts[textKey(tile.key)] !== undefined) continue
      const made = tiles.find((each) => each.deleted !== true && !known.has(each.id) && each.text?.body === tile.body)
      if (made === undefined) continue
      state.texts[textKey(tile.key)] = made.id
      known.add(made.id)
    }
    yield* save
  })

  const syncDashboard = Effect.fnUntraced(function*(dashboard: DashboardDef, live: ReadonlyArray<Row>) {
    yield* Console.log(`Dashboard ${ownedName(dashboard.name)}`)
    const name = ownedName(dashboard.name)
    const dashboardId = yield* upsert({
      path: "dashboards/",
      ids: state.dashboards,
      key: dashboard.key,
      body: { name, description: ownedDescription(dashboard.description), pinned: dashboard.pinned ?? false },
      findNamed: Effect.succeed(findOwned(live, name, isOwned)),
      live: (id) => live.find((row) => row.id === id)
    })

    for (const insight of insightsOf(dashboard)) {
      const key = `${dashboard.key}/${insight.key}`
      yield* attempt(
        `insight ${key}`,
        Effect.gen(function*() {
          const query = yield* resolved(insight.query)
          yield* upsert({
            path: "insights/",
            ids: state.insights,
            key,
            body: {
              name: ownedName(insight.name),
              description: ownedDescription(insight.description),
              query,
              dashboards: [dashboardId],
              saved: true,
              // Restores an insight soft-deleted in PostHog that the state still points at.
              deleted: false
            },
            findNamed: findInsight(ownedName(insight.name))
          })
        })
      )
    }
    yield* attempt(`layout ${dashboard.key}`, syncLayout(dashboard, dashboardId))
  })

  /** PATCHes one definition found by exact name; with `fallback`, retries a refused body (paid fields) without them. */
  const syncDefinition = Effect.fnUntraced(function*(
    listPath: string,
    name: string,
    body: Readonly<Record<string, unknown>>,
    fallback?: Readonly<Record<string, unknown>>
  ) {
    const rows = yield* list(api, `${listPath}search=${encodeURIComponent(name)}`)
    const definition = rows.find((row) => row["name"] === name)
    if (definition === undefined) {
      missing.push(name)
      return
    }
    const path = `${listPath.replace(/\?.*$/, "")}${String(definition["id"])}/`
    yield* call(api, "PATCH", path, body).pipe(
      Effect.catchTag("PostHogFailed", (error) =>
        fallback !== undefined && error.status >= 400 && error.status < 500
          ? call(api, "PATCH", path, fallback)
          : Effect.fail(error))
    )
    counts.updated++
  })

  if (options.steps.has("project")) {
    yield* Console.log("Project settings")
    const patch = settingsPatch(project)
    if (Object.keys(patch).length === 0) counts.unchanged++
    else if ((yield* attempt("project settings", call(api, "PATCH", "", patch))) !== undefined) {
      counts.updated++
      yield* Console.log(`  set ${Object.keys(patch).join(", ")}`)
    }
  }

  if (options.steps.has("actions")) {
    yield* syncList(
      "actions",
      plan.actions.map((action) => ({
        key: action.key,
        body: { name: ownedName(action.name), description: ownedDescription(action.description), steps: action.steps }
      }))
    )
  }

  if (options.steps.has("cohorts")) {
    yield* syncList(
      "cohorts",
      plan.cohorts.map((cohort) => ({
        key: cohort.key,
        body: {
          name: ownedName(cohort.name),
          description: ownedDescription(cohort.description),
          filters: cohort.filters,
          is_static: false
        }
      }))
    )
  }

  if (options.steps.has("dashboards")) {
    const live = (yield* list(api, "dashboards/")).filter((row) => row["deleted"] !== true)
    for (const dashboard of plan.dashboards) {
      yield* attempt(`dashboard ${dashboard.key}`, syncDashboard(dashboard, live))
    }
  }

  if (options.steps.has("definitions")) {
    yield* Console.log("Definitions")
    for (const event of eventDefinitions()) {
      yield* attempt(
        `event definition ${event.name}`,
        syncDefinition("event_definitions/?", event.name, { description: event.description, tags: event.tags }, {
          description: event.description
        })
      )
    }
    for (const property of propertyDefinitions()) {
      yield* attempt(
        `property definition ${property.name}`,
        syncDefinition("property_definitions/?type=event&", property.name, {
          description: property.description,
          property_type: property.type
        }, { description: property.description })
      )
    }
  }

  if (options.check) {
    yield* Console.log("Checking every insight's query")
    for (const dashboard of plan.dashboards) {
      for (const insight of insightsOf(dashboard)) {
        yield* attempt(
          `query ${dashboard.key}/${insight.key}`,
          resolved(insight.query).pipe(
            Effect.flatMap((query) =>
              call(api, "POST", "query/", { query: (query as { readonly source: unknown }).source })
            )
          )
        )
      }
    }
  }

  return {
    project: `${String(project["name"])} (${api.projectId})`,
    ...counts,
    failures,
    missing
  } satisfies ApplyReport
})
