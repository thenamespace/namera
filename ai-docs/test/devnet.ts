import { Bundler, Chain, Devnet } from "devnet/effect"
import { aa } from "devnet/modules/aa"
import { tokens } from "devnet/modules/tokens"

import { namera } from "../../packages/sdk/test/chain/devnet.ts"

// The devnet the ai-docs examples run on: the SDK's (Kernel 3.3 on EntryPoint 0.7, Namera's contracts at their
// production addresses, ERC-7562 checked by the dev bundler) plus a mock USDC standing in for Base Sepolia's.

export default class Docs extends Devnet.make("namera-docs")
  .add({ first: Chain.ethereum({ chainId: 31337 }), second: Chain.ethereum({ chainId: 31338 }) })
  .enable(
    aa({
      chains: ["first", "second"],
      entryPoints: ["0.7"],
      accounts: ["kernel@3.3"],
      paymaster: false,
      bundler: Bundler.dev({ validation: "full", bundling: "immediate" })
    }),
    namera,
    tokens({ chains: ["first"], tokens: { USDC: { decimals: 6 } } })
  )
{}
