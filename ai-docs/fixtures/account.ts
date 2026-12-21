import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, type Hex, http } from "viem"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const client = createPublicClient({ chain: baseSepolia, transport: http() })
export const owner = privateKeyToAccount(process.env["OWNER_KEY"] as Hex)

export const account = await KernelAccount.from({ client, owner })
