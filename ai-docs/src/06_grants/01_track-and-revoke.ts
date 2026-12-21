/**
 * @title Checking a grant and revoking it
 *
 * Anyone can read a grant's status and remaining limits without a key. Revoking is an owner operation: it needs the
 * owner's bundler client and gas, and must run on every chain the grant covers.
 */
import { Bundler, Grant, KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, type Hex, http } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const grant = Grant.parse(process.env["GRANT_TOKEN"] as string)

const status = await Grant.getStatus(client, { grant })
console.log(status.state, status.limits)

const owner = privateKeyToAccount(process.env["OWNER_KEY"] as Hex)
const account = await KernelAccount.from({ client, owner })
const ownerClient = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env["PIMLICO_API_KEY"] as string })
})

const receipt = await Grant.revokeSync(ownerClient, { grant })
console.log(receipt?.status)
