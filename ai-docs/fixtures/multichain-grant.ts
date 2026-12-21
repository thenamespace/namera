import { Grant, KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { sepolia } from "viem/chains"

import { account, owner } from "./account.ts"
import { session } from "./session.ts"

export const sepoliaClient = createPublicClient({ chain: sepolia, transport: http() })
export const sepoliaAccount = await KernelAccount.from({ client: sepoliaClient, owner })

export const grant = await Grant.create({ account: [account, sepoliaAccount], session })
