import type { PolicyKind } from "../../lib/taxonomy.ts"

export interface PolicySummary {
  readonly builder: string
  readonly kind: PolicyKind
  /** The rule in plain words, as an example. */
  readonly rule: string
}

/** Every policy a session can use, in plain words, from the SDK's own documentation. */
export const policySummaries: ReadonlyArray<PolicySummary> = [
  { builder: "Policy.function", kind: "call", rule: "Call swap() on this router, only if the recipient is you" },
  { builder: "Policy.erc20Transfer", kind: "call", rule: "Send USDC to this merchant, at most 50 per transfer" },
  { builder: "Policy.erc20Approve", kind: "call", rule: "Approve this spender for at most 100 USDC" },
  { builder: "Policy.nativeTransfer", kind: "call", rule: "Send ETH to these addresses, up to 0.01 each" },
  { builder: "Policy.call", kind: "call", rule: "Call one function by its selector, any arguments" },
  { builder: "Policy.anyCall", kind: "call", rule: "Any call, except to the account's own infrastructure" },
  { builder: "Policy.spend", kind: "limit", rule: "Spend at most 200 USDC a day, transfers and approvals" },
  { builder: "Policy.value", kind: "limit", rule: "Send at most 0.05 ETH a week, across all calls" },
  { builder: "Policy.rateLimit", kind: "limit", rule: "At most 20 operations an hour" },
  { builder: "Policy.gas", kind: "limit", rule: "At most 0.01 ETH of gas a day, sponsored included" },
  { builder: "Policy.approvals", kind: "limit", rule: "Approve only these spenders, never unlimited" },
  {
    builder: "Policy.signTypedData",
    kind: "signing",
    rule: "Sign this app's Permit messages, with conditions on fields"
  },
  { builder: "Policy.execution", kind: "execution", rule: "Run a check contract before and after every operation" },
  { builder: "Policy.custom", kind: "execution", rule: "Any policy contract that implements IPolicy" }
]

export const kindLabels: Readonly<Record<PolicyKind, string>> = {
  call: "What it may call",
  limit: "How much and how often",
  signing: "What it may sign",
  execution: "Checks around every call"
}
