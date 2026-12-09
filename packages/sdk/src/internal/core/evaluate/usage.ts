import * as AbiFunction from "ox/AbiFunction"
import * as AbiParameters from "ox/AbiParameters"
import * as Hash from "ox/Hash"
import * as Hex from "ox/Hex"

import type { Compiled, Contracts } from "../session/compile.ts"

// What a session has used of its limits: each limit policy counts per (configuration, tag, period), and its `usage`
// view reads a counter (contracts/src/policies/lib/LimitPolicy.sol). A limit with a usage key counts per (usage key,
// tag, period) for the account instead, shared with the account's other sessions under that key, and `usageOfKey`
// reads it whether or not this session is enabled yet (KeyedLimitPolicy.sol).

/**
 * The tags the value, rate-limit and gas policies count under; a spend limit counts under its token.
 *
 * @internal
 */
export const tags = {
  value: Hash.keccak256(Hex.fromString("namera.value")),
  rateLimit: Hash.keccak256(Hex.fromString("namera.rate-limit")),
  gas: Hash.keccak256(Hex.fromString("namera.gas"))
} as const

/**
 * One counter to read: a limit policy's, for a tag and a period (seconds, 0 for the lifetime).
 *
 * @internal
 */
export interface Counter {
  readonly policy: Hex.Hex
  readonly tag: Hex.Hex
  readonly period: bigint
  readonly usageKey?: Hex.Hex | undefined
}

/** @internal */
export const tokenTag = (token: Hex.Hex): Hex.Hex => Hex.padLeft(token.toLowerCase() as Hex.Hex, 32)

/**
 * A key for a counter, to look its usage up.
 *
 * @internal
 */
export const counterKey = (counter: Counter): string =>
  `${counter.policy.toLowerCase()}:${counter.tag.toLowerCase()}:${counter.period}:${
    counter.usageKey?.toLowerCase() ?? ""
  }`

/** @internal */
export const limits = AbiParameters.from([
  "(address token, uint256 amount, uint256 period, bool countApprovals, bool countNative, uint8 nativeShift)[]"
])
const keyedLimits = AbiParameters.from([
  "(address token, uint256 amount, uint256 period, bool countApprovals, bool countNative, uint8 nativeShift)[]",
  "bytes32"
])

/**
 * A spend configuration's `initData` read back: its limits, and the usage key after them if any (the array's offset
 * is 0x40 then, as `SpendPolicy._decode` tells them apart).
 *
 * @internal
 */
export const decodeSpend = (initData: Hex.Hex): {
  readonly entries: ReadonlyArray<
    {
      readonly token: Hex.Hex
      readonly amount: bigint
      readonly period: bigint
      readonly countApprovals: boolean
      readonly countNative: boolean
      readonly nativeShift: number
    }
  >
  readonly usageKey?: Hex.Hex | undefined
} => {
  if (Hex.toBigInt(Hex.slice(initData, 0, 32)) !== BigInt(0x40)) {
    const [entries] = AbiParameters.decode(limits, initData, { checksumAddress: true })
    return { entries }
  }
  const [entries, usageKey] = AbiParameters.decode(keyedLimits, initData, { checksumAddress: true })
  return { entries, usageKey }
}
/** @internal */
export const amountAndPeriod = AbiParameters.from(["uint256", "uint256"])
const amountPeriodAndKey = AbiParameters.from(["uint256", "uint256", "bytes32"])

/**
 * A budget's `initData` read back: the amount, the period and the usage key (after them, 96 bytes) if any.
 *
 * @internal
 */
export const decodeBudget = (
  initData: Hex.Hex
): { readonly budget: bigint; readonly period: bigint; readonly usageKey?: Hex.Hex | undefined } => {
  if (Hex.size(initData) < 96) {
    const [budget, period] = AbiParameters.decode(amountAndPeriod, initData)
    return { budget, period }
  }
  const [budget, period, usageKey] = AbiParameters.decode(amountPeriodAndKey, initData)
  return { budget, period, usageKey }
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/**
 * One budget of a session: what it limits (a token's spending, native value, operations or gas), how much per period
 * (seconds, 0 for the lifetime), and the counter its policy keeps.
 *
 * @internal
 */
export interface Limit extends Counter {
  readonly kind: "spend" | "value" | "rateLimit" | "gas"
  readonly token?: Hex.Hex | undefined
  readonly budget: bigint
}

/**
 * Every budget the session's limit policies keep.
 *
 * @internal
 */
export const limitsOf = (compiled: Compiled, contracts: Contracts): ReadonlyArray<Limit> =>
  compiled.userOpPolicies.flatMap(({ initData, policy }): ReadonlyArray<Limit> => {
    if (same(policy, contracts.spendPolicy)) {
      const { entries, usageKey } = decodeSpend(initData)
      return entries.map((limit) => ({
        kind: "spend",
        policy,
        token: limit.token,
        tag: tokenTag(limit.token),
        budget: limit.amount,
        period: limit.period,
        ...(usageKey === undefined ? {} : { usageKey })
      }))
    }
    const kind = same(policy, contracts.valuePolicy)
      ? "value" as const
      : same(policy, contracts.rateLimitPolicy)
      ? "rateLimit" as const
      : same(policy, contracts.gasPolicy)
      ? "gas" as const
      : undefined
    if (kind === undefined) return []
    const { budget, period, usageKey } = decodeBudget(initData)
    return [{ kind, policy, tag: tags[kind], budget, period, ...(usageKey === undefined ? {} : { usageKey }) }]
  })

/**
 * Every counter the session's limit policies keep.
 *
 * @internal
 */
export const counters = (compiled: Compiled, contracts: Contracts): ReadonlyArray<Counter> =>
  limitsOf(compiled, contracts).map(({ period, policy, tag, usageKey }) => ({
    policy,
    tag,
    period,
    ...(usageKey === undefined ? {} : { usageKey })
  }))

/**
 * Smart Sessions' configuration id of a session's user operation policies on an account:
 * `keccak256(account ‖ permissionId)`.
 *
 * @internal
 */
export const userOpConfigId = (account: Hex.Hex, permissionId: Hex.Hex): Hex.Hex =>
  Hash.keccak256(Hex.concat(account, permissionId))

const usage = AbiFunction.from(
  "function usage(bytes32 configId, address multiplexer, address account, bytes32 tag, uint256 period, uint256 time) view returns (uint256)"
)

const usageOfKey = AbiFunction.from(
  "function usageOfKey(bytes32 usageKey, address multiplexer, address account, bytes32 tag, uint256 period, uint256 time) view returns (uint256)"
)

/** @internal */
export const encodeUsage = (options: {
  readonly counter: Counter
  readonly account: Hex.Hex
  readonly permissionId: Hex.Hex
  readonly smartSession: Hex.Hex
  readonly time: bigint
}): Hex.Hex =>
  options.counter.usageKey !== undefined
    ? AbiFunction.encodeData(usageOfKey, [
      options.counter.usageKey,
      options.smartSession,
      options.account,
      options.counter.tag,
      options.counter.period,
      options.time
    ])
    : AbiFunction.encodeData(usage, [
      userOpConfigId(options.account, options.permissionId),
      options.smartSession,
      options.account,
      options.counter.tag,
      options.counter.period,
      options.time
    ])

/** @internal */
export const decodeUsage = (result: Hex.Hex): bigint => AbiFunction.decodeResult(usage, result)

/**
 * When the period of `period` seconds containing `time` ends: the first second of the next one. `undefined` for the
 * lifetime.
 *
 * @internal
 */
export const resetsAt = (period: bigint, time: bigint): number | undefined =>
  period === BigInt(0) ? undefined : Number((time / period + BigInt(1)) * period)
