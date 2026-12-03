/**
 * Grant requests: an agent asks an owner for a session. The agent proposes its session key and the policies it needs,
 * on which account and chains and why; the owner reviews the request, may tighten the session, and signs a grant with
 * `Grant.create`.
 *
 * **Details**
 *
 * A request is plain data with no secret in it, serialized to JSON or a compact `nmrq1_` token for a link or a QR
 * code. Nothing in it is trusted: `GrantRequest.parse` rebuilds the session and checks every field, and the owner signs
 * whatever session they choose, so a request can only ask.
 *
 * @stability experimental
 * @since 2.0.0
 */
import * as Predicate from "effect/Predicate"
import * as Address from "ox/Address"

import type * as GrantError from "./GrantError.ts"
import * as internal from "./internal/core/grant/request.ts"
import { describe as describeSession } from "./internal/core/session/describe.ts"
import type * as Session from "./Session.ts"
import * as SessionError from "./SessionError.ts"

/**
 * A grant request: the proposed session (with the agent's session key), and optionally the account and chains it asks
 * for, who asks, why, and until when the request is worth answering (seconds).
 *
 * @stability experimental
 * @category models
 * @since 2.0.0
 */
export type GrantRequest = internal.GrantRequest

/**
 * Checks whether a value is a `GrantRequest` (its shape; `parse` checks its contents).
 *
 * @stability experimental
 * @category guards
 * @since 2.0.0
 */
export const isGrantRequest = (u: unknown): u is GrantRequest =>
  Predicate.hasProperty(u, "type") && u.type === "grant-request" && Predicate.hasProperty(u, "version")
  && Predicate.hasProperty(u, "session")

/**
 * Builds a request for a session the agent proposes.
 *
 * **Gotchas**
 *
 * Throws `SessionError` (`InvalidSession`) for a malformed account, chain ids, requester or expiry.
 *
 * **Example** (An agent asking for a spending session)
 *
 * ```ts
 * import { GrantRequest, Policy, Session, SessionKey } from "@namera-ai/sdk"
 *
 * declare const agentAddress: `0x${string}`
 * declare const USDC: `0x${string}`
 *
 * const request = GrantRequest.create({
 *   session: Session.from({
 *     signer: SessionKey.ecdsa(agentAddress),
 *     validUntil: Session.expiresIn({ days: 7 }),
 *     policies: [
 *       Policy.erc20Transfer({ token: USDC }),
 *       Policy.spend({ token: USDC, amount: 50_000000n, period: "day" }),
 *       Policy.gas({ maxCost: 10n ** 16n, period: "day" })
 *     ]
 *   }),
 *   chainIds: [8453],
 *   requester: { name: "Research agent" },
 *   reason: "Pay for API calls, up to 50 USDC a day."
 * })
 * const token = GrantRequest.serialize(request, { format: "token" }) // "nmrq1_…"
 * ```
 *
 * @stability experimental
 * @category constructors
 * @since 2.0.0
 */
export function create(options: create.Options): GrantRequest {
  const request = {
    version: internal.REQUEST_VERSION,
    type: "grant-request",
    session: options.session,
    ...(options.account === undefined ? {} : { account: options.account }),
    ...(options.chainIds === undefined ? {} : { chainIds: options.chainIds }),
    ...(options.requester === undefined ? {} : { requester: options.requester }),
    ...(options.reason === undefined ? {} : { reason: options.reason }),
    ...(options.expiresAt === undefined ? {} : { expiresAt: options.expiresAt })
  } as const
  const checked = internal.check(request)
  if ("problem" in checked) {
    throw SessionError.invalidSession([{ code: "INVALID_DATA", message: checked.problem }])
  }
  return {
    ...checked.request,
    ...(options.account === undefined ? {} : { account: Address.checksum(options.account) })
  }
}

/**
 * Types of `GrantRequest.create`.
 *
 * @stability experimental
 * @since 2.0.0
 */
export declare namespace create {
  /**
   * The proposed session, and optionally the account and chains asked for, who asks, why, and the request's expiry.
   *
   * @stability experimental
   * @category utility types
   * @since 2.0.0
   */
  export interface Options {
    readonly session: Session.Session
    readonly account?: `0x${string}` | undefined
    readonly chainIds?: ReadonlyArray<number> | undefined
    readonly requester?: { readonly name?: string | undefined; readonly url?: string | undefined } | undefined
    readonly reason?: string | undefined
    readonly expiresAt?: number | undefined
  }
}

/**
 * Serializes a request: canonical JSON (the default), or a compact `nmrq1_` token for a link or a QR code.
 *
 * @stability experimental
 * @category conversions
 * @since 2.0.0
 */
export const serialize = (
  request: GrantRequest,
  options?: { readonly format?: "json" | "token" | undefined }
): string => options?.format === "token" ? internal.toToken(request) : internal.requestJson(request)

/**
 * Reads a request from its JSON, its token, or the value itself, checking every field and rebuilding its session.
 *
 * **Gotchas**
 *
 * Throws `GrantError` (`Malformed`, `VersionUnsupported`) for anything else.
 *
 * @stability experimental
 * @category conversions
 * @since 2.0.0
 */
export function parse(input: unknown): GrantRequest {
  const result = internal.parse(input)
  if ("error" in result) throw result.error
  return result.request
}

/**
 * Types of `GrantRequest.parse`.
 *
 * @stability experimental
 * @since 2.0.0
 */
export declare namespace parse {
  /**
   * The errors `GrantRequest.parse` can throw.
   *
   * @stability experimental
   * @category utility types
   * @since 2.0.0
   */
  export type ErrorType = GrantError.GrantError
}

/**
 * Describes a request in plain language for the owner's review: who asks and why, for which account and chains, until
 * when, then what the session allows (recomputed from its policies).
 *
 * @stability experimental
 * @category utils
 * @since 2.0.0
 */
export const describe = (request: GrantRequest, options?: Session.describe.Options): ReadonlyArray<string> => [
  `${request.requester?.name ?? "An agent"}${
    request.requester?.url === undefined ? "" : ` (${request.requester.url})`
  } asks for a session${request.account === undefined ? "" : ` on ${request.account}`}${
    request.chainIds === undefined
      ? ""
      : ` on chain${request.chainIds.length === 1 ? "" : "s"} ${request.chainIds.join(", ")}`
  }.`,
  ...(request.reason === undefined ? [] : [`Reason given: ${request.reason}`]),
  ...(request.expiresAt === undefined
    ? []
    : [`The request expires at ${new Date(request.expiresAt * 1000).toISOString()}.`]),
  ...describeSession(request.session, options)
]
