import * as Hex from "ox/Hex"

/**
 * ERC-7562's LIM-010: the shared mempool refuses a user operation larger than 8,192 bytes.
 *
 * @internal
 */
export const MAX_OPERATION_SIZE = 8192

/**
 * What a v0.7 user operation is made of, as viem holds it.
 *
 * @internal
 */
export interface OperationParts {
  readonly factory?: Hex.Hex | undefined
  readonly factoryData?: Hex.Hex | undefined
  readonly callData?: Hex.Hex | undefined
  readonly paymaster?: Hex.Hex | undefined
  readonly paymasterData?: Hex.Hex | undefined
  readonly signature: Hex.Hex
}

const dynamic = (bytes: number): number => 32 + Math.ceil(bytes / 32) * 32

/**
 * The size of a user operation's `PackedUserOperation` ABI encoding, as `handleOps` carries it and LIM-010 counts it:
 * five static words and four offsets, then `initCode`, `callData`, `paymasterAndData` and `signature`, each a length
 * word and its padded bytes.
 *
 * @internal
 */
export const packedSize = (operation: OperationParts): number => {
  const initCode = operation.factory === undefined ? 0 : 20 + Hex.size(operation.factoryData ?? "0x")
  // paymaster ‖ verification gas limit ‖ post-op gas limit (16 bytes each) ‖ data.
  const paymasterAndData = operation.paymaster === undefined ? 0 : 52 + Hex.size(operation.paymasterData ?? "0x")
  return 9 * 32 + dynamic(initCode) + dynamic(Hex.size(operation.callData ?? "0x")) + dynamic(paymasterAndData)
    + dynamic(Hex.size(operation.signature))
}
