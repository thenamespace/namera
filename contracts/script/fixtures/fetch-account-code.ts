// Fetches the deployed bytecode of EntryPoint 0.7 and the smart accounts used by test/accounts into
// test/fixtures/accounts/<chainId>/<name>@<address>.hex, one folder per chain, so account tests run locally without an
// RPC.
//
//   node script/fixtures/fetch-account-code.ts
//
// Kernel 3.3's implementation differs by chain: it caches its EIP-712 domain separator and chain id at deployment
// (immutables). Everything else is the same code on every launch chain. Uses Alchemy when ALCHEMY_API_KEY is set, else
// the public RPCs, and checks each endpoint's chain id.
import { mkdirSync, rmSync, writeFileSync } from "node:fs"

const alchemyKey = process.env.ALCHEMY_API_KEY
const endpoint = (network: string, publicRpc: string) =>
  alchemyKey ? `https://${network}.g.alchemy.com/v2/${alchemyKey}` : publicRpc

const CHAINS: ReadonlyArray<{ readonly id: number; readonly rpc: string }> = [
  { id: 84532, rpc: endpoint("base-sepolia", "https://sepolia.base.org") },
  { id: 8453, rpc: endpoint("base-mainnet", "https://mainnet.base.org") }
]

const CONTRACTS: Record<string, string> = {
  "entrypoint-0.7": "0x0000000071727De22E5E9d8BAf0edAc6f37da032",
  "entrypoint-0.7-sender-creator": "0xEFC2c1444eBCC4Db75e7613d20C6a62fF67A167C",
  "kernel-3.3-factory": "0x2577507b78c2008Ff367261CB6285d44ba5eF2E9",
  "kernel-factory-staker": "0xd703aaE79538628d27099B8c4f621bE4CCd142d5",
  "kernel-3.3-implementation": "0xd6CEDDe84be40893d153Be9d467CD6aD37875b28",
  "kernel-ecdsa-validator": "0x845ADb2C711129d4f3966735eD98a9F09fC4cE57"
}

async function rpc(url: string, method: string, params: ReadonlyArray<unknown>): Promise<string> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params })
  })
  const { result, error } = (await response.json()) as { result?: string; error?: unknown }
  if (!result || result === "0x") throw new Error(`${method} ${JSON.stringify(params)}: ${JSON.stringify(error)}`)
  return result
}

const DIR = "test/fixtures/accounts"

const chains = await Promise.all(CHAINS.map(async (chain) => {
  const id = Number(await rpc(chain.rpc, "eth_chainId", []))
  if (id !== chain.id) throw new Error(`the RPC for chain ${chain.id} is on chain ${id}`)
  const contracts = await Promise.all(
    Object.entries(CONTRACTS).map(async ([name, address]) => ({
      name,
      address,
      code: await rpc(chain.rpc, "eth_getCode", [address, "latest"])
    }))
  )
  return { id, contracts }
}))
rmSync(DIR, { recursive: true, force: true })
for (const { contracts, id } of chains) {
  mkdirSync(`${DIR}/${id}`, { recursive: true })
  for (const { address, code, name } of contracts) writeFileSync(`${DIR}/${id}/${name}@${address}.hex`, `${code}\n`)
}
console.log(`wrote ${Object.keys(CONTRACTS).length} contracts for chains ${CHAINS.map((chain) => chain.id).join(", ")}`)
