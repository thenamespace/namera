/*
 * PostHog's private REST API for one project, with a personal API key: JSON in and out, retries on 429 and 5xx (with
 * backoff, honouring Retry-After), and paginated lists.
 */
import * as Effect from "effect/Effect"
import * as HttpClient from "effect/http/HttpClient"
import * as HttpClientRequest from "effect/http/HttpClientRequest"
import * as Predicate from "effect/Predicate"
import type * as Redacted from "effect/Redacted"
import * as Schedule from "effect/Schedule"

import { PostHogFailed } from "../errors.ts"

export interface PostHogApi {
  /** The app host (https://eu.posthog.com), not the ingestion host or proxy. */
  readonly host: string
  readonly projectId: string
  readonly key: Redacted.Redacted<string>
}

/** A JSON object as PostHog returns it. */
export type Row = Readonly<Record<string, unknown>> & { readonly id: number }

type Method = "GET" | "POST" | "PATCH"

/** `path` relative to the project (`dashboards/`), or a full URL (a list's `next`). */
const urlOf = (api: PostHogApi, path: string) =>
  path.startsWith("https://") || path.startsWith("http://")
    ? path
    : `${api.host.replace(/\/+$/, "")}/api/projects/${api.projectId}/${path}`

const detailOf = (json: unknown): string => {
  if (Predicate.isObject(json) && "detail" in json) return String(json["detail"])
  return JSON.stringify(json).slice(0, 400)
}

/** Sends `method path` with `body` as JSON and returns the JSON response; a status of 400 or more fails. */
export const call = Effect.fn("posthog.call")(function*(api: PostHogApi, method: Method, path: string, body?: unknown) {
  const client = (yield* HttpClient.HttpClient).pipe(
    HttpClient.retryTransient({
      schedule: Schedule.exponential("500 millis").pipe(Schedule.jittered),
      times: 5
    })
  )
  const failed = (status: number, message: string) => PostHogFailed.make({ method, path, status, message })

  const request = HttpClientRequest.make(method)(urlOf(api, path)).pipe(
    HttpClientRequest.bearerToken(api.key),
    HttpClientRequest.acceptJson,
    (request) => body === undefined ? request : HttpClientRequest.bodyJsonUnsafe(request, body)
  )
  const response = yield* client.execute(request).pipe(Effect.mapError((cause) => failed(0, cause.message)))
  if (response.status === 204) return {}
  const json = yield* response.json.pipe(Effect.mapError(() => failed(response.status, "the response is not JSON")))
  if (response.status >= 400) return yield* failed(response.status, detailOf(json))
  return json
})

/** `call`, for endpoints that answer with one object. */
export const callRow = (api: PostHogApi, method: Method, path: string, body?: unknown) =>
  call(api, method, path, body).pipe(Effect.map((json) => json as Row))

/** Every row of a paginated list (`results`, then `next`). */
export const list = Effect.fn("posthog.list")(function*(api: PostHogApi, path: string) {
  const rows: Array<Row> = []
  let next: string | null = `${path}${path.includes("?") ? "&" : "?"}limit=200`
  while (next !== null) {
    const page = (yield* call(api, "GET", next)) as { readonly results?: ReadonlyArray<Row>; readonly next?: unknown }
    rows.push(...(page.results ?? []))
    next = typeof page.next === "string" ? page.next : null
  }
  return rows
})
