import type { SmartAccount } from "@namera-ai/sdk/effect"
import { Effect } from "effect"
import { zeroAddress } from "viem"

import { chainOf } from "../chain.test-utils.ts"

const typedData = {
  domain: { name: "Example", version: "1", chainId: 31337, verifyingContract: zeroAddress },
  types: { Mail: [{ name: "contents", type: "string" }] },
  primaryType: "Mail",
  message: { contents: "hello" }
} as const

/** Whether viem verifies the account's ERC-1271 signatures of a message and of typed data. */
export const verifies = Effect.fnUntraced(function*(account: SmartAccount.SmartAccount) {
  const { client } = yield* chainOf()
  return yield* Effect.promise(async () =>
    await client.verifyMessage({
      address: account.address,
      message: "hello",
      signature: await account.signMessage({ message: "hello" })
    })
    && await client.verifyTypedData({
      address: account.address,
      ...typedData,
      signature: await account.signTypedData(typedData)
    })
  )
})
