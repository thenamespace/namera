import * as AllowPolicy from "@namera-ai/contracts/AllowPolicy"
import * as ApprovalPolicy from "@namera-ai/contracts/ApprovalPolicy"
import * as ArgPolicy from "@namera-ai/contracts/ArgPolicy"
import * as GasPolicy from "@namera-ai/contracts/GasPolicy"
import * as RateLimitPolicy from "@namera-ai/contracts/RateLimitPolicy"
import * as SessionHook from "@namera-ai/contracts/SessionHook"
import * as SignaturePolicy from "@namera-ai/contracts/SignaturePolicy"
import * as SpendPolicy from "@namera-ai/contracts/SpendPolicy"
import * as ValuePolicy from "@namera-ai/contracts/ValuePolicy"

// Server only: route loaders read this so the contracts' ABIs never reach the browser.

const MODULES = {
  AllowPolicy,
  ApprovalPolicy,
  ArgPolicy,
  GasPolicy,
  RateLimitPolicy,
  SessionHook,
  SignaturePolicy,
  SpendPolicy,
  ValuePolicy
} as const

/** Chains Namera's contracts are deployed on, by id, with their block explorer. */
const CHAINS: Readonly<Record<number, { readonly name: string; readonly explorer: string }>> = {
  8453: { name: "Base", explorer: "https://basescan.org" },
  84532: { name: "Base Sepolia", explorer: "https://sepolia.basescan.org" },
  11155111: { name: "Sepolia", explorer: "https://sepolia.etherscan.io" },
  421614: { name: "Arbitrum Sepolia", explorer: "https://sepolia.arbiscan.io" },
  11155420: { name: "OP Sepolia", explorer: "https://sepolia-optimism.etherscan.io" }
}

export interface PolicyContract {
  readonly name: string
  readonly address: string
  readonly chains: ReadonlyArray<{ readonly name: string; readonly url: string }>
}

/** A contract's address (the same on every chain) and the chains it is deployed on. */
export function policyContract(name: string): PolicyContract | undefined {
  const module = MODULES[name as keyof typeof MODULES]
  if (module === undefined) return undefined
  const chains = Object.keys(module.deploymentsV1)
    .map(Number)
    .filter((id) => CHAINS[id] !== undefined)
    .sort((a, b) => a - b)
    .map((id) => ({ name: CHAINS[id]!.name, url: `${CHAINS[id]!.explorer}/address/${module.addressV1}` }))
  return { name, address: module.addressV1, chains }
}
