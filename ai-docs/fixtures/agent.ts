import { Bundler, Grant } from "@namera-ai/sdk"
import { createPublicClient, type Hex, http } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })
export const grant = Grant.parse(process.env["GRANT_TOKEN"])
const sessionKey = privateKeyToAccount(process.env["AGENT_KEY"] as Hex)

export const agent = await Grant.toAccount(client, { grant, signer: sessionKey })
export const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env["PIMLICO_API_KEY"] as string })
})
