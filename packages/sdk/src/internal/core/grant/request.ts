import * as Base64 from "ox/Base64"
import * as Bytes from "ox/Bytes"
import * as Hex from "ox/Hex"

import * as GrantError from "../../../GrantError.ts"
import { make, type Session } from "../session/session.ts"
import * as sessionKey from "../sessionKey.ts"
import { compress, decompress } from "./fastLz.ts"
import { fromJson, toJson } from "./grant.ts"

// A grant request: what an agent asks an owner for (its session key, the session it proposes, on which account and
// chains, and why), as plain data, JSON or an `nmrq1_` token, for a link or a QR code. The owner reviews it, may
// tighten the session, and signs a grant with `Grant.create`.

/** The request format's version. @internal */
export const REQUEST_VERSION = 1

/** The token's prefix: a Namera request, version 1. @internal */
export const REQUEST_PREFIX = "nmrq1_"

/** A grant request: the proposed session, and what the agent says about where, who and why. */
export interface GrantRequest {
  readonly version: 1
  readonly type: "grant-request"
  readonly session: Session
  /** The account the agent asks to act for, when it knows it. */
  readonly account?: Hex.Hex | undefined
  /** The chains it asks for, when it names them. */
  readonly chainIds?: ReadonlyArray<number> | undefined
  readonly requester?: { readonly name?: string | undefined; readonly url?: string | undefined } | undefined
  readonly reason?: string | undefined
  /** When the request stops being worth answering (seconds). */
  readonly expiresAt?: number | undefined
}

const malformed = (detail: string) => GrantError.make(new GrantError.Malformed({ detail }))

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const isText = (value: unknown, max: number): value is string => typeof value === "string" && value.length <= max

const KNOWN = ["version", "type", "session", "account", "chainIds", "requester", "reason", "expiresAt"]

/**
 * Checks a request's fields and rebuilds its session (so its policies are normalised and its key checked), or says
 * what is wrong. Unknown fields are refused, as for grants.
 *
 * @internal
 */
export const check = (value: unknown): { readonly request: GrantRequest } | { readonly problem: string } => {
  if (!isRecord(value)) return { problem: "expected an object" }
  const unknown = Object.keys(value).find((key) => !KNOWN.includes(key))
  if (unknown !== undefined) return { problem: `unknown field ${unknown}` }
  if (value["type"] !== "grant-request") return { problem: "type must be \"grant-request\"" }
  const { account, chainIds, expiresAt, reason, requester } = value
  if (account !== undefined && !(typeof account === "string" && /^0x[0-9a-fA-F]{40}$/.test(account))) {
    return { problem: "account must be an address" }
  }
  if (
    chainIds !== undefined
    && !(Array.isArray(chainIds) && chainIds.length > 0
      && chainIds.every((chainId) => Number.isSafeInteger(chainId) && chainId > 0))
  ) {
    return { problem: "chainIds must be chain ids" }
  }
  if (reason !== undefined && !isText(reason, 1000)) {
    return { problem: "reason must be text of at most 1,000 characters" }
  }
  if (expiresAt !== undefined && !(Number.isSafeInteger(expiresAt) && (expiresAt as number) > 0)) {
    return { problem: "expiresAt must be whole seconds" }
  }
  if (requester !== undefined) {
    if (!isRecord(requester) || Object.keys(requester).some((key) => key !== "name" && key !== "url")) {
      return { problem: "requester must be { name?, url? }" }
    }
    if (requester["name"] !== undefined && !isText(requester["name"], 200)) {
      return { problem: "requester.name must be text of at most 200 characters" }
    }
    if (requester["url"] !== undefined && !(isText(requester["url"], 2000) && /^https?:\/\//.test(requester["url"]))) {
      return { problem: "requester.url must be an http(s) URL" }
    }
  }

  const proposed = value["session"]
  if (!isRecord(proposed)) return { problem: "session must be a session" }
  const signer = proposed["signer"] as Session["signer"] | undefined
  const built = signer?.type === "ecdsa"
    ? sessionKey.ecdsa(signer.threshold, signer.signers)
    : signer?.type === "passkey"
    ? sessionKey.passkey(signer.threshold, signer.passkeys)
    : undefined
  if (built === undefined || "problem" in built) return { problem: "its session key is invalid" }
  try {
    const rebuilt = make(proposed as never)
    if ("problems" in rebuilt) {
      return { problem: `its session is invalid: ${rebuilt.problems.map((entry) => entry.message).join("; ")}` }
    }
    return { request: { ...(value as unknown as GrantRequest), session: rebuilt.session } }
  } catch (cause) {
    return { problem: `its session can't be rebuilt: ${cause instanceof Error ? cause.message : String(cause)}` }
  }
}

/** The request as canonical JSON (keys sorted, bigints tagged), as grants are written. @internal */
export const requestJson = (request: GrantRequest): string => toJson(request as never)

/** The compact token: `nmrq1_` and the canonical JSON, FastLZ-compressed, in base64url. @internal */
export const toToken = (request: GrantRequest): string =>
  `${REQUEST_PREFIX}${
    Base64.fromBytes(Bytes.fromHex(compress(Hex.fromString(requestJson(request)))), { url: true, pad: false })
  }`

/**
 * Reads a request from its JSON, its token, or the value itself.
 *
 * @internal
 */
export const parse = (
  input: unknown
): { readonly request: GrantRequest } | { readonly error: GrantError.GrantError } => {
  let value: unknown = input
  if (typeof input === "string") {
    const text = input.trim()
    let json = text
    if (text.startsWith(REQUEST_PREFIX)) {
      const body = text.slice(REQUEST_PREFIX.length)
      if (body.length === 0 || !/^[A-Za-z0-9_-]*$/.test(body)) {
        return { error: malformed("the token is not valid base64url") }
      }
      try {
        json = Hex.toString(decompress(Hex.fromBytes(Base64.toBytes(body))))
      } catch {
        return { error: malformed("the token is not valid base64url") }
      }
    }
    try {
      value = fromJson(json)
    } catch {
      return { error: malformed("expected JSON or a grant request token") }
    }
  }
  const version = isRecord(value) ? value["version"] : undefined
  if (isRecord(value) && version !== REQUEST_VERSION) {
    return { error: GrantError.make(new GrantError.VersionUnsupported({ version })) }
  }
  const checked = check(value)
  return "problem" in checked ? { error: malformed(`not a grant request: ${checked.problem}`) } : checked
}
