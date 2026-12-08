/**
 * The one-line summary of each generated reference page, by its path under the reference folder without `.mdx`
 * (`sdk/grant`, `contracts/gas-policy`). The docs show it under the title on the page's share card, which fits two
 * lines, so each is one plain sentence of at most 100 characters. A page without an entry has no `summary`.
 */
export const referenceSummaries: ReadonlyMap<string, string> = new Map([
  [
    "sdk/account-error",
    "Why building or using a smart account failed, from missing Smart Sessions to a chain mismatch."
  ],
  [
    "sdk/browser-keystore",
    "P-256 keys held by the browser through WebCrypto and IndexedDB, ready to sign for an agent."
  ],
  ["sdk/bundler-error", "Bundler rejections with decoded AAxx codes, unsupported methods and dropped operations."],
  ["sdk/bundler", "Helpers that return the transport and fee hook to spread into viem's createBundlerClient."],
  ["sdk/chain-error", "Transport failures, JSON-RPC errors, reverted calls and timeouts from the caller's client."],
  [
    "sdk/compat-error",
    "An account, bundler and paymaster that can't work together, refused before anything is signed."
  ],
  ["sdk/compat", "Compat.check for one account, bundler and paymaster combination, Compat.matrix for all of them."],
  ["sdk/grant-error", "Why a grant could not be read or checked, from a bad owner signature to an uncovered chain."],
  ["sdk/grant-request", "Create, serialize, parse and describe an agent's request to an owner for a session."],
  ["sdk/grant", "Create, check, change, revoke and serialize the signed artifact that lets an agent act."],
  ["sdk/kernel-account", "Kernel 3.3 as a viem smart account, owned by a key, by passkeys or through EIP-7702."],
  ["sdk/key", "The public half of a key a Keystore holds, with its address on each chain namespace."],
  ["sdk/keystore-error", "Failures storing, reading or signing with keys, or using an unsupported curve or chain."],
  ["sdk/keystore", "In-memory and encrypted JSON key stores, with create, list, sign and toAccount."],
  ["sdk/namera-actions", "The viem decorator that binds the SDK's network functions to a client under client.namera."],
  ["sdk/namera-error", "The union of every SDK error, with isNameraError, decode, fromJSON and toJSON to handle it."],
  ["sdk/node-keystore", "Encrypted key files for Node, Bun and Deno, and key stores backed by the OS keychain."],
  ["sdk/otel", "Bridge the SDK's spans onto your app's OpenTelemetry tracer, nested under its active span."],
  [
    "sdk/paymaster-error",
    "Paymaster rejections: refused operations, inactive sponsorship, low funds or the wrong bundler."
  ],
  ["sdk/paymaster", "Helpers returning getPaymasterStubData and getPaymasterData for viem's createBundlerClient."],
  [
    "sdk/policy-violation-error",
    "Calls, arguments, budgets and signatures a session would refuse, caught before signing."
  ],
  ["sdk/policy", "Constructors for every call, limit and signing policy a session can hold, and their conditions."],
  [
    "sdk/serialization-error",
    "Failures parsing a serialized error with NameraError.fromJSON, such as an unknown version."
  ],
  [
    "sdk/session-error",
    "Problems Session.from finds in its input, and the reasons Session.validate refuses a session."
  ],
  ["sdk/session-key-error", "Invalid signers, passkey keys, repeats or thresholds found when building a session key."],
  ["sdk/session-key", "Build the agent's signer from ECDSA keys or passkeys, alone or with a threshold."],
  ["sdk/session", "Build a session directly or from an ERC-7715 request, validate it and read its permission id."],
  [
    "sdk/smart-account",
    "Build, connect to or detect an account, install Smart Sessions, manage owners, sign across chains."
  ],
  [
    "contracts/allow-policy",
    "Addresses and ABI of the policy that allows every action or operation it is attached to."
  ],
  [
    "contracts/approval-policy",
    "Functions, events and errors of the policy that caps approvals per listed spender and token."
  ],
  ["contracts/arg-policy", "Every function, event and error of the policy that checks a call's arguments and value."],
  [
    "contracts/ecdsa-session-validator",
    "Addresses and functions of the stateless k-of-n ECDSA validator for session keys."
  ],
  [
    "contracts/gas-policy",
    "ABI and addresses of the gas budget per period that counts each operation at its worst case."
  ],
  [
    "contracts/rate-limit-policy",
    "Interface of the policy that caps operations per period, per session or per usage key."
  ],
  [
    "contracts/session-hook",
    "Addresses and ABI of the hook that runs execution policies around operations on Kernel 3.3."
  ],
  [
    "contracts/signature-policy",
    "ABI of the policy that limits which verifiers and typed data a session key may sign for."
  ],
  [
    "contracts/smart-session",
    "Addresses, functions, events and errors of the ERC-7579 validator behind every session."
  ],
  ["contracts/spend-policy", "ABI and addresses of the ERC-20 budgets per token and period across a whole operation."],
  ["contracts/value-policy", "Interface of the native currency budget per period, per session or shared by usage key."],
  [
    "contracts/webauthn-validator",
    "Addresses and ABI of the passkey validator for owners and session keys on Kernel 3.3."
  ]
])
