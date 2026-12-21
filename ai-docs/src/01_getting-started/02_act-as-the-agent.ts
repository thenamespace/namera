/**
 * @title Sending an operation as the agent
 *
 * Runs on the agent's host, with the grant token and the session key. The SDK checks each operation against the
 * session's policies before the session key signs, so a refused call never reaches the bundler. A refusal is an
 * answer to report, not a crash. Run the file to pay 10 USDC on Base Sepolia through Pimlico.
 */
import { Bundler, Grant, PolicyViolationError } from "@namera-ai/sdk"
import {
  type Address,
  type Chain,
  type Client,
  createPublicClient,
  erc20Abi,
  type Hex,
  http,
  type LocalAccount,
  parseUnits,
  type Transport
} from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

export const pay = async (options: {
  readonly client: Client<Transport, Chain, LocalAccount | undefined>
  readonly bundler: Bundler.Bundler
  readonly token: string
  readonly sessionKey: LocalAccount
  readonly usdc: Address
  readonly to: Address
  readonly amount: bigint
}) => {
  const grant = Grant.parse(options.token)
  const agent = await Grant.toAccount(options.client, { grant, signer: options.sessionKey })
  const bundler = createBundlerClient({ account: agent, client: options.client, ...options.bundler })

  try {
    const hash = await bundler.sendUserOperation({
      calls: [{ to: options.usdc, abi: erc20Abi, functionName: "transfer", args: [options.to, options.amount] }]
    })
    const receipt = await bundler.waitForUserOperationReceipt({ hash })
    return { sent: receipt.success } as const
  } catch (error) {
    if (!PolicyViolationError.isPolicyViolationError(error)) throw error
    return { refused: error.reason._tag, message: error.message } as const
  }
}

if (import.meta.main) {
  const result = await pay({
    client: createPublicClient({ chain: baseSepolia, transport: http() }),
    bundler: Bundler.pimlico({ apiKey: process.env["PIMLICO_API_KEY"] as string }),
    token: process.env["GRANT_TOKEN"] as string,
    sessionKey: privateKeyToAccount(process.env["AGENT_KEY"] as Hex),
    usdc: "0x036CbD53842c5426634e7929541eC2318f3dCF7e",
    to: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
    amount: parseUnits("10", 6)
  })
  console.log(result)
}
