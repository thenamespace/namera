import { assert } from "@effect/vitest"
import { Bundler, Grant, NameraError, Policy, PolicyViolationError } from "@namera-ai/sdk/effect"
import {
  connect,
  createConfig,
  getCallsStatus,
  getCapabilities,
  sendCalls,
  signTypedData,
  waitForCallsStatus
} from "@wagmi/core"
import { Devnet } from "devnet/effect"
import { DevnetTest } from "devnet/vitest/effect"
import { Effect } from "effect"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import {
  createPublicClient,
  createWalletClient,
  custom,
  encodeFunctionData,
  hashTypedData,
  type Hex,
  http,
  parseAbi,
  parseEther
} from "viem"
import { entryPoint07Abi, entryPoint07Address } from "viem/account-abstraction"

import { namera } from "../../../examples/wagmiConnector.ts"
import { bundlerClient, chainOf, gasLimit } from "../chain.test-utils.ts"
import Namera from "../devnet.ts"
import { attempt, grantFor, newAddress, transfer as transferOf } from "./grants.test-utils.ts"

// The agent's EIP-1193 provider: wagmi through the example connector, viem's wallet client through `custom`, a
// policy refusal that reaches the app as the Namera error, and a batch sponsored by an ERC-7677 paymaster service.

const token = newAddress()
const recipient = newAddress()
const transfer = (amount: bigint) => transferOf(token, recipient, amount)

const permit = (value: bigint) => ({
  domain: { name: "Token", version: "1", chainId: 31337, verifyingContract: token },
  types: { Permit: [{ name: "spender", type: "address" }, { name: "value", type: "uint256" }] },
  primaryType: "Permit" as const,
  message: { spender: recipient, value }
})

const policies = [
  Policy.erc20Transfer({ token, to: [recipient], amount: { lte: 100n } }),
  Policy.signTypedData({ ...permit(0n), message: { spender: recipient, value: { lte: 10n } } }),
  gasLimit
]

/** The grant's provider and viem's wallet client on it. */
const walletFor = Effect.fnUntraced(function*(options: { readonly sponsored?: boolean } = {}) {
  const chain = yield* chainOf()
  const { account, grant, sessionKey } = yield* grantFor(policies, options)
  const provider = yield* Grant.toProvider({
    grant,
    signer: sessionKey,
    client: chain.client,
    bundler: Bundler.from({ url: chain.aa.bundler!.url })
  })
  const wallet = createWalletClient({ account: account.address, chain: chain.chain, transport: custom(provider) })
  return { address: account.address, grant, provider, sessionKey, wallet }
})

/** What the verifying contract (the token) hears from the account when it checks a signature of `typedData`. */
const verifiedByToken = Effect.fnUntraced(function*(
  address: Hex,
  typedData: ReturnType<typeof permit>,
  signature: Hex
) {
  const { client } = yield* chainOf()
  return yield* Effect.promise(() =>
    client.readContract({
      account: token,
      address,
      abi: parseAbi(["function isValidSignature(bytes32 hash, bytes signature) view returns (bytes4)"]),
      functionName: "isValidSignature",
      args: [hashTypedData(typedData), signature]
    })
  )
})

/** The EIP-1193 error a viem error wraps: the provider's own, with its code and data. */
const providerError = (error: unknown) => {
  let current = error as { readonly cause?: unknown; readonly code?: unknown; readonly data?: unknown } | undefined
  while (current !== undefined && (current as { readonly name?: unknown }).name !== "ProviderRpcError") {
    current = current.cause as typeof current
  }
  assert.isDefined(current, String(error))
  return current as { readonly code: number; readonly data?: unknown }
}

/** The provider's error a viem call rejects with. */
const rejection = <A>(evaluate: () => PromiseLike<A>) => Effect.map(Effect.flip(attempt(evaluate)), providerError)

// A paymaster that sponsors every operation: `validatePaymasterUserOp` returns an empty context and validation data 0,
// so the EntryPoint never calls `postOp` (`mstore(0, 0x40) return(0, 0x60)`). It touches no storage, so a bundler
// that enforces ERC-7562 accepts it unstaked.
const paymaster = "0x00000000000000000000000000000000000a7677" as const

/** Deploys and funds the paymaster, and serves its ERC-7677 service; the methods it was asked go to `requests`. */
const paymasterService = Effect.gen(function*() {
  const chain = yield* chainOf()
  yield* Effect.promise((): Promise<unknown> =>
    chain.client.request({ method: "anvil_setCode" as never, params: [paymaster, "0x604060005260606000f3"] as never })
  )
  yield* chain.send({
    account: chain.accounts[0]!,
    to: entryPoint07Address,
    data: encodeFunctionData({ abi: entryPoint07Abi, functionName: "depositTo", args: [paymaster] }),
    value: parseEther("1")
  })

  // The same fields for the stub and the final data.
  const requests: Array<string> = []
  const server = createServer((request, response) => {
    let body = ""
    request.on("data", (chunk) => (body += chunk))
    request.on("end", () => {
      const { id, method } = JSON.parse(body) as { readonly id: number; readonly method: string }
      requests.push(method)
      response.setHeader("content-type", "application/json")
      response.end(JSON.stringify({
        jsonrpc: "2.0",
        id,
        result: {
          paymaster,
          paymasterData: "0x",
          paymasterVerificationGasLimit: "0x8000",
          paymasterPostOpGasLimit: "0x0"
        }
      }))
    })
  })
  yield* Effect.acquireRelease(
    Effect.promise(() => new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))),
    () => Effect.promise(() => new Promise<void>((resolve) => server.close(() => resolve())))
  )
  return { requests, url: `http://127.0.0.1:${(server.address() as AddressInfo).port}` }
})

DevnetTest.layer(Namera)("Grant.toProvider", (it) => {
  it.layer(DevnetTest.isolated(Namera), { buildPerTest: true })((it) => {
    it.effect("sends a batch and reads its status through wagmi's sendCalls and getCallsStatus", () =>
      Effect.gen(function*() {
        const chain = yield* Devnet.chain(Namera, "first")
        const { account, grant, sessionKey } = yield* grantFor(policies)
        const config = createConfig({
          chains: [chain.chain],
          connectors: [
            namera({
              grant,
              signer: sessionKey,
              client: chain.client,
              bundler: Bundler.from({ url: chain.aa.bundler!.url })
            })
          ],
          transports: { [chain.chainId]: http(chain.rpcUrl) },
          multiInjectedProviderDiscovery: false,
          storage: null
        })

        const connection = yield* Effect.promise(() => connect(config, { connector: config.connectors[0]! }))
        assert.deepStrictEqual(connection.accounts, [account.address])
        assert.deepInclude(yield* Effect.promise(() => getCapabilities(config)), {
          31337: { atomic: { status: "supported" }, paymasterService: { supported: true } }
        })

        // The batch waits in the bundler's mempool until it bundles.
        yield* chain.aa.bundler!.setBundling("manual")
        const { id } = yield* Effect.promise(() => sendCalls(config, { calls: [transfer(10n), transfer(20n)] }))
        assert.deepInclude(yield* Effect.promise(() => getCallsStatus(config, { id })), {
          status: "pending",
          statusCode: 100,
          atomic: true
        })

        yield* chain.aa.bundler!.flush
        const status = yield* Effect.promise(() => waitForCallsStatus(config, { id, pollingInterval: 50 }))
        assert.deepInclude(status, { status: "success", statusCode: 200, chainId: 31337, version: "2.0.0" })
        assert.deepStrictEqual(status.receipts?.map((receipt) => receipt.status), ["success"])

        // The session is enabled now, so the session key signs typed data its policy allows.
        const signature = yield* Effect.promise(() => signTypedData(config, permit(5n)))
        assert.strictEqual(yield* verifiedByToken(account.address, permit(5n), signature), "0x1626ba7e")
      }))

    it.effect("works as viem's custom transport, forwarding reads and refusing transactions", () =>
      Effect.gen(function*() {
        const chain = yield* chainOf()
        const { address, grant, provider, sessionKey, wallet } = yield* walletFor()

        const { id } = yield* Effect.promise(() => wallet.sendCalls({ calls: [transfer(1n)], forceAtomic: true }))
        assert.strictEqual(
          (yield* Effect.promise(() => wallet.waitForCallsStatus({ id, pollingInterval: 50 }))).status,
          "success"
        )
        // The batch's id is its user operation's hash, which the bundler knows.
        const agent = yield* Grant.toAccount(chain.client, { grant, signer: sessionKey })
        const bundler = yield* bundlerClient(agent)
        assert.isTrue((yield* Effect.promise(() => bundler.getUserOperationReceipt({ hash: id as Hex }))).success)

        // eth_signTypedData_v4: viem sends the typed data as JSON, its integers as strings.
        const signature = yield* Effect.promise(() => wallet.signTypedData(permit(5n)))
        assert.strictEqual(yield* verifiedByToken(address, permit(5n), signature), "0x1626ba7e")
        assert.strictEqual((yield* rejection(() => wallet.signTypedData(permit(11n)))).code, 4100)

        const reads = createPublicClient({ chain: chain.chain, transport: custom(provider) })
        const [balance, expected] = yield* Effect.promise(() =>
          Promise.all([reads.getBalance({ address }), chain.client.getBalance({ address })])
        )
        assert.strictEqual(balance, expected)
        const [block, head] = yield* Effect.promise(() =>
          Promise.all([reads.getBlockNumber(), chain.client.getBlockNumber()])
        )
        assert.strictEqual(block, head)

        // What AgentKit's viem wallet provider sends: a session key signs no transactions.
        assert.strictEqual((yield* rejection(() => wallet.sendTransaction({ to: recipient, value: 0n }))).code, 4200)
      }))

    it.effect("refuses a batch its policies don't allow before signing, with the Namera error as data", () =>
      Effect.gen(function*() {
        const { wallet } = yield* walletFor()

        const error = yield* rejection(() => wallet.sendCalls({ calls: [transfer(1_000n)] }))
        assert.strictEqual(error.code, 4100)
        const received = yield* NameraError.fromJSON(error.data)
        assert.instanceOf(received, PolicyViolationError.PolicyViolationError)
        assert.strictEqual((received as PolicyViolationError.PolicyViolationError).reason._tag, "ArgumentRejected")
      }))

    it.effect("sponsors a batch that names an ERC-7677 paymaster service in its capabilities", () =>
      Effect.gen(function*() {
        const { client } = yield* chainOf()
        const { requests, url } = yield* paymasterService
        const { address, wallet } = yield* walletFor({ sponsored: true })
        const balance = yield* Effect.promise(() => client.getBalance({ address }))

        const { id } = yield* Effect.promise(() =>
          wallet.sendCalls({ calls: [transfer(1n)], capabilities: { paymasterService: { url } } })
        )
        assert.strictEqual(
          (yield* Effect.promise(() => wallet.waitForCallsStatus({ id, pollingInterval: 50 }))).status,
          "success"
        )

        assert.includeMembers(requests, ["pm_getPaymasterStubData", "pm_getPaymasterData"])
        // The paymaster paid: the account's balance is untouched.
        assert.strictEqual(yield* Effect.promise(() => client.getBalance({ address })), balance)
      }))
  })
})
