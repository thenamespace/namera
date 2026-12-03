import * as Address from "ox/Address"
import type * as Hex from "ox/Hex"

import * as sessionKey from "../sessionKey.ts"
import type { GasPolicy, Period, Policy } from "./policy.ts"
import { type Problem, problem } from "./problem.ts"
import { make, type Session } from "./session.ts"

// ERC-7715 (`wallet_requestExecutionPermissions`, Draft) permission requests read into Namera sessions. The request
// shape follows the EIP (`chainId` hex, `to` the session account, `rules: [{ type: "expiry" }]`) and MetaMask's
// Advanced Permissions (`chainId` a number, `expiry` and `signer` at the top level, bigint amounts). Allowances and
// periodic budgets of native tokens and ERC-20s map to a transfer policy and a spend or value limit; streams and
// approval revocations have no Namera policy and are refused.

/** An ERC-7715 permission request, as the EIP and MetaMask's Advanced Permissions write it. */
export interface Erc7715Request {
  readonly chainId: number | string
  readonly from?: string | undefined
  readonly to?: string | undefined
  readonly signer?: { readonly type?: string; readonly data?: { readonly address?: string } } | undefined
  readonly permission: {
    readonly type: string
    readonly isAdjustmentAllowed?: boolean | undefined
    readonly data: Readonly<Record<string, unknown>>
  }
  readonly rules?:
    | ReadonlyArray<{ readonly type: string; readonly data?: Readonly<Record<string, unknown>> }>
    | undefined
  readonly expiry?: number | string | undefined
}

/** What the caller adds to a request: the gas limit every session needs, recipients for native transfers. @internal */
export interface Erc7715Options {
  readonly gas: GasPolicy
  readonly recipients?: ReadonlyArray<Hex.Hex> | undefined
  readonly usageKey?: Hex.Hex | undefined
  readonly sponsored?: boolean | undefined
  readonly validUntil?: number | undefined
}

/** A session read from an ERC-7715 request, and what the request said about it. */
export interface Erc7715Session {
  readonly session: Session
  readonly chainId: number
  readonly account?: Address.Address | undefined
  readonly justification?: string | undefined
  readonly isAdjustmentAllowed: boolean
}

// Amounts as bigints, numbers, hex or decimal strings; never negative or fractional.
const amountOf = (value: unknown): bigint | undefined => {
  if (typeof value === "bigint") return value >= BigInt(0) ? value : undefined
  if (typeof value === "number") return Number.isSafeInteger(value) && value >= 0 ? BigInt(value) : undefined
  if (typeof value === "string" && /^(0x[0-9a-fA-F]+|\d+)$/.test(value)) return BigInt(value)
  return undefined
}

const secondsOf = (value: unknown): number | undefined => {
  const amount = amountOf(value)
  return amount === undefined || amount > BigInt(Number.MAX_SAFE_INTEGER) ? undefined : Number(amount)
}

const addressOf = (value: unknown): Address.Address | undefined =>
  typeof value === "string" && Address.validate(value, { strict: false }) ? Address.checksum(value) : undefined

const expiryOf = (request: Erc7715Request): number | undefined => {
  const rule = request.rules?.find((entry) => entry.type === "expiry")
  return secondsOf(rule?.data?.["timestamp"] ?? request.expiry)
}

const refused = (message: string): { readonly problems: ReadonlyArray<Problem> } => ({
  problems: [problem("UNSUPPORTED_PERMISSION", message)]
})
const invalid = (message: string): { readonly problems: ReadonlyArray<Problem> } => ({
  problems: [problem("INVALID_DATA", message)]
})

/**
 * Reads an ERC-7715 permission request into a session for its session account, or lists what can't be read.
 *
 * @internal
 */
export const fromErc7715 = (
  request: Erc7715Request,
  options: Erc7715Options
): { readonly result: Erc7715Session } | { readonly problems: ReadonlyArray<Problem> } => {
  const chainId = secondsOf(request.chainId)
  if (chainId === undefined || chainId === 0) return invalid("chainId must be a chain id, as a number or hex")
  const sessionAccount = addressOf(request.signer?.data?.address ?? request.to)
  if (sessionAccount === undefined) return invalid("the request names no session account (to, or signer.data.address)")
  const account = request.from === undefined ? undefined : addressOf(request.from)
  if (request.from !== undefined && account === undefined) return invalid("from must be an address")

  const { data, type } = request.permission
  const startTime = data["startTime"] === undefined ? 0 : secondsOf(data["startTime"])
  if (startTime === undefined) return invalid("startTime must be whole seconds")
  const validUntil = expiryOf(request) ?? options.validUntil
  if (validUntil === undefined) {
    return invalid("the request has no expiry rule: pass validUntil, as Namera sessions always end")
  }

  const usageKey = options.usageKey === undefined ? {} : { usageKey: options.usageKey }
  const native = (amountField: string, period: Period): ReadonlyArray<Policy> | string => {
    const amount = amountOf(data[amountField])
    if (amount === undefined) return `${amountField} must be an amount`
    if (options.recipients === undefined || options.recipients.length === 0) {
      return "native-token permissions name no recipient: pass recipients, as Namera allows native transfers to listed addresses only"
    }
    return [
      { type: "nativeTransfer", to: [...options.recipients] },
      { type: "value", amount, period, ...usageKey }
    ]
  }
  const erc20 = (amountField: string, period: Period): ReadonlyArray<Policy> | string => {
    const token = addressOf(data["tokenAddress"])
    if (token === undefined) return "tokenAddress must be an address"
    const amount = amountOf(data[amountField])
    if (amount === undefined) return `${amountField} must be an amount`
    return [
      options.recipients === undefined || options.recipients.length === 0
        ? { type: "erc20Transfer", token }
        : { type: "erc20Transfer", token, to: [...options.recipients] },
      { type: "spend", token, amount, period, ...usageKey }
    ]
  }
  const periodOf = (): Period | string => {
    const seconds = secondsOf(data["periodDuration"])
    return seconds === undefined || seconds === 0 ? "periodDuration must be whole seconds" : { seconds }
  }

  let policies: ReadonlyArray<Policy> | string
  switch (type) {
    case "native-token-allowance":
      policies = native("allowanceAmount", "lifetime")
      break
    case "erc20-token-allowance":
      policies = erc20("allowanceAmount", "lifetime")
      break
    case "native-token-periodic": {
      const period = periodOf()
      policies = typeof period === "string" ? period : native("periodAmount", period)
      break
    }
    case "erc20-token-periodic": {
      const period = periodOf()
      policies = typeof period === "string" ? period : erc20("periodAmount", period)
      break
    }
    default:
      return refused(
        `the ERC-7715 permission type ${type} has no Namera policy (supported: native-token-allowance, native-token-periodic, erc20-token-allowance, erc20-token-periodic)`
      )
  }
  if (typeof policies === "string") return invalid(policies)

  const signer = sessionKey.ecdsa(1, [sessionAccount])
  if ("problem" in signer) return invalid("the session account is not a valid session key")
  const built = make({
    signer: signer.sessionKey,
    policies: [...policies, options.gas],
    validAfter: startTime,
    validUntil,
    ...(options.sponsored === undefined ? {} : { sponsored: options.sponsored })
  })
  if ("problems" in built) return built
  const justification = data["justification"]
  return {
    result: {
      session: built.session,
      chainId,
      ...(account === undefined ? {} : { account }),
      ...(typeof justification === "string" ? { justification } : {}),
      isAdjustmentAllowed: request.permission.isAdjustmentAllowed === true
    }
  }
}
