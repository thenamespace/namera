/**
 * @title Sending an operation as the agent
 *
 * Runs on the agent's host, with the grant token and the session key. The SDK checks each operation against the
 * session's policies before the session key signs, so a refused call never reaches the bundler.
 */
import { Bundler, Grant, PolicyViolationError } from "@namera-ai/sdk"
import { createPublicClient, erc20Abi, type Hex, http, parseUnits } from "viem"
import { createBundlerClient } from "viem/account-abstraction"
import { privateKeyToAccount } from "viem/accounts"
import { baseSepolia } from "viem/chains"

const USDC = "0x036CbD53842c5426634e7929541eC2318f3dCF7e"
const MERCHANT = "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65"

const client = createPublicClient({ chain: baseSepolia, transport: http() })
const sessionKey = privateKeyToAccount(process.env["AGENT_KEY"] as Hex)
const grant = Grant.parse(process.env["GRANT_TOKEN"] as string)

const agent = await Grant.toAccount(client, { grant, signer: sessionKey })
const bundler = createBundlerClient({
  account: agent,
  client,
  ...Bundler.pimlico({ apiKey: process.env["PIMLICO_API_KEY"] as string })
})

try {
  const hash = await bundler.sendUserOperation({
    calls: [{ to: USDC, abi: erc20Abi, functionName: "transfer", args: [MERCHANT, parseUnits("10", 6)] }]
  })
  await bundler.waitForUserOperationReceipt({ hash })
} catch (error) {
  // A refusal is an answer, not a crash: report which rule the call broke.
  if (!PolicyViolationError.isPolicyViolationError(error)) throw error
  console.error(error.reason._tag, error.message)
}
