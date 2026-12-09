import type * as Hex from "ox/Hex"

// What the SDK needs to know about a chain beyond viem's definition of it: how its native currency is named, who pays
// for user operations there, whether native value exists, and how fees and gas are chosen. Most chains need nothing
// here; Arc and Tempo (stablecoin-gas chains) do.

/**
 * Arc's USDC: its ERC-20 interface at this address and the native currency are one balance, the native side in 18
 * decimals and the ERC-20 in 6. The address exists only on Arc, so a `Policy.spend` on it is Arc's by construction.
 *
 * @internal
 */
export const ARC_USDC: Hex.Hex = "0x3600000000000000000000000000000000000000"

/**
 * How far Arc's native USDC (18 decimals) is above its ERC-20 (6): `SpendPolicy` counts `ceil(value / 10^12)`.
 *
 * @internal
 */
export const ARC_USDC_NATIVE_SHIFT = 12

/** The gas limits the SDK sets itself where bundler estimates don't hold (Tempo). @internal */
export interface FixedGas {
  readonly verificationGasLimit: bigint
  readonly callGasLimit: bigint
  readonly preVerificationGas: bigint
}

/** @internal */
export interface ChainProfile {
  /** The native currency's symbol and decimals, for text. */
  readonly native: { readonly symbol: string; readonly decimals: number }
  /**
   * Who pays for user operations: the account (or its paymaster) through the EntryPoint, or only the bundler, where
   * the chain has no native value to prefund with (Tempo).
   */
  readonly gasPayer: "account" | "bundler"
  /** Whether calls can carry native value. */
  readonly nativeValue: boolean
  /** The ERC-20 whose balance the native currency is (Arc's USDC), when there is one. */
  readonly nativeToken?: Hex.Hex | undefined
  /** The most priority fee worth paying: the chain's own advice, below a vendor's spiking `fast` quote (Arc). */
  readonly priorityFeeCap?: bigint | undefined
  /** Gas limits set without the bundler's estimate (Tempo). */
  readonly fixedGas?: FixedGas | undefined
}

const gwei = (value: number) => BigInt(value) * BigInt(1_000_000_000)

const eth = { symbol: "ETH", decimals: 18 } as const

const account = (symbol: string): ChainProfile => ({
  native: { symbol, decimals: 18 },
  gasPayer: "account",
  nativeValue: true
})

/**
 * Arc (docs.arc.io): native USDC; a base fee of at least 20 gwei goes to the block producer, and "a priority fee of 0
 * is accepted, ~1 gwei during congestion", so 2 gwei of priority is plenty. Pimlico's `fast` quote swung to ~325 gwei
 * on Arc testnet (2026-12-09).
 */
const arc: ChainProfile = {
  native: { symbol: "USDC", decimals: 18 },
  gasPayer: "account",
  nativeValue: true,
  nativeToken: ARC_USDC,
  priorityFeeCap: gwei(2)
}

/**
 * Tempo (tempo.com/developers): no native token, `CALLVALUE` and `BALANCE` are always 0, so an account can't prefund
 * the EntryPoint: only zero-fee operations the bundler pays for go through. Gas is priced in attodollars (10^-18 USD).
 * Bundler estimates don't hold there (Pimlico, 2026-12-09: ENABLE estimation fails, call gas too low), so the SDK sets
 * limits itself: 18.5M in all, under Pimlico's 20M per operation; an ENABLE of a 5-policy session and the account's
 * deployment used 11.7M.
 */
const tempo: ChainProfile = {
  native: { symbol: "USD", decimals: 18 },
  gasPayer: "bundler",
  nativeValue: false,
  fixedGas: {
    verificationGasLimit: BigInt(14_000_000),
    callGasLimit: BigInt(4_000_000),
    preVerificationGas: BigInt(500_000)
  }
}

const profiles: { readonly [chainId: number]: ChainProfile } = {
  1: account(eth.symbol),
  11155111: account(eth.symbol),
  8453: account(eth.symbol),
  84532: account(eth.symbol),
  42161: account(eth.symbol),
  421614: account(eth.symbol),
  10: account(eth.symbol),
  11155420: account(eth.symbol),
  4663: account(eth.symbol),
  46630: account(eth.symbol),
  137: account("POL"),
  80002: account("POL"),
  43114: account("AVAX"),
  43113: account("AVAX"),
  5042: arc,
  5042002: arc,
  4217: tempo,
  42431: tempo
}

const unknown: ChainProfile = { native: { symbol: "native", decimals: 18 }, gasPayer: "account", nativeValue: true }

/**
 * A chain's profile; a chain Namera has none for is treated as an ordinary account-pays chain.
 *
 * @internal
 */
export const profileOf = (chainId: number | undefined): ChainProfile =>
  chainId === undefined ? unknown : profiles[chainId] ?? unknown

/**
 * The gas limits to fill in an operation on a chain with fixed gas (Tempo), keeping any the caller set; `undefined`
 * elsewhere, where the bundler estimates. viem runs it as an account's `userOperation.estimateGas` hook, and skips
 * the bundler's estimate once all three limits are set.
 *
 * @internal
 */
export const fixedGasOf = (chainId: number | undefined, operation: Partial<FixedGas>): FixedGas | undefined => {
  const fixed = profileOf(chainId).fixedGas
  return fixed === undefined ? undefined : {
    verificationGasLimit: operation.verificationGasLimit ?? fixed.verificationGasLimit,
    callGasLimit: operation.callGasLimit ?? fixed.callGasLimit,
    preVerificationGas: operation.preVerificationGas ?? fixed.preVerificationGas
  }
}
