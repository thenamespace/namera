// A viem local account whose signatures come from a function that signs a 32-byte hash, as viem's own
// `privateKeyToAccount` builds them (viem 3: `Account.from({ publicKey, sign })`).
import type { LocalAccount, SignableMessage, Signature, TransactionSerializable, TypedDataDefinition } from "viem"
import { hashMessage, hashTypedData, keccak256, parseSignature, serializeTransaction } from "viem"
import { toAccount } from "viem/accounts"
import { hashAuthorization } from "viem/utils"

import type { Hex } from "./client.ts"

/**
 * A viem local account: it signs messages, typed data, transactions and EIP-7702 authorizations itself.
 */
export type { LocalAccount }

/**
 * What a digest to sign is of: a bare digest, or the message, typed data, transaction or EIP-7702 authorization it
 * hashes. The digest is always what gets signed; the request is context, for a store that logs or asks for approval.
 */
export type SignRequest =
  | { readonly type: "digest" }
  | { readonly type: "message"; readonly message: SignableMessage }
  | { readonly type: "typedData"; readonly typedData: TypedDataDefinition }
  | { readonly type: "transaction"; readonly transaction: TransactionSerializable }
  | {
    readonly type: "authorization"
    readonly authorization: { readonly address: Hex; readonly chainId: number; readonly nonce: number }
  }

/**
 * Builds a local account from a function that signs a hash as `r ‖ s ‖ v` (65 bytes), told what the hash is of.
 *
 * @internal
 */
export const localAccount = (options: {
  readonly address: Hex
  readonly publicKey: Hex
  readonly sign: (hash: Hex, request: SignRequest) => Promise<Hex>
}): LocalAccount => {
  const { address, publicKey, sign } = options
  const account = toAccount({
    address,
    sign: ({ hash }) => sign(hash, { type: "digest" }),
    signMessage: ({ message }) => sign(hashMessage(message), { type: "message", message }),
    signTypedData: (typedData) =>
      sign(hashTypedData(typedData as Parameters<typeof hashTypedData>[0]), {
        type: "typedData",
        typedData: typedData as TypedDataDefinition
      }),
    signAuthorization: async (authorization) => {
      const target = authorization.contractAddress ?? authorization.address
      const signed = { address: target, chainId: authorization.chainId, nonce: authorization.nonce }
      const signature = parseSignature(
        await sign(hashAuthorization(signed), { type: "authorization", authorization: signed })
      )
      return { address: target, chainId: authorization.chainId, nonce: authorization.nonce, ...signature }
    },
    signTransaction: async (transaction, { serializer = serializeTransaction } = {}) => {
      // An EIP-4844 transaction signs its payload without the sidecars, as viem does.
      const signable = transaction.type === "eip4844" ? { ...transaction, sidecars: false } : transaction
      const signature: Signature = parseSignature(
        await sign(keccak256(await serializer(signable as TransactionSerializable)), {
          type: "transaction",
          transaction: transaction as TransactionSerializable
        })
      )
      return serializer(transaction, signature)
    }
  })
  return { ...account, publicKey }
}
