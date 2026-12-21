/**
 * @title Checking a grant and revoking it
 *
 * Anyone can read a grant's status and remaining limits without a key. Revoking is an owner operation: it needs the
 * owner's account, a bundler and gas, and must run on every chain the grant covers. Run the file to revoke a grant on
 * Base Sepolia.
 */
import { Bundler, Grant, KernelAccount } from "@namera-ai/sdk"
import { type Chain, type Client, createPublicClient, type Hex, http, type LocalAccount, type Transport } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const status = async (
  options: { readonly client: Client<Transport, Chain, LocalAccount | undefined>; readonly token: string }
) => {
  const { limits, state } = await Grant.getStatus(options.client, { grant: Grant.parse(options.token) })
  return { state, limits }
}

export const revoke = async (options: {
  readonly client: Client<Transport, Chain, LocalAccount | undefined>
  readonly bundler: Bundler.Bundler
  readonly owner: LocalAccount
  readonly token: string
}) => {
  const account = await KernelAccount.from({ client: options.client, owner: options.owner })
  const ownerClient = createBundlerClient({ account, client: options.client, ...options.bundler })
  const receipt = await Grant.revokeSync(ownerClient, { grant: Grant.parse(options.token) })
  return receipt?.status
}

if (import.meta.main) {
  const client = createPublicClient({ chain: baseSepolia, transport: http() })
  const token = process.env["GRANT_TOKEN"] as string
  console.log(await status({ client, token }))
  console.log(
    await revoke({
      client,
      bundler: Bundler.pimlico({ apiKey: process.env["PIMLICO_API_KEY"] as string }),
      owner: privateKeyToAccount(process.env["OWNER_KEY"] as Hex),
      token
    })
  )
}
