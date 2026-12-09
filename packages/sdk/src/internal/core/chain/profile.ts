import type * as Hex from "ox/Hex"

// Facts about chains whose native currency isn't plain ETH-like value (Arc, Tempo).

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
