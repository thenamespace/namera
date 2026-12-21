# @namera-ai/sdk

## 2.0.1

### Patch Changes

- [#115](https://github.com/thenamespace/namera/pull/115) [`731582b`](https://github.com/thenamespace/namera/commit/731582b63e842b2a10fa696a7bcf17e9345a3b3f) Thanks [@envoy1084](https://github.com/envoy1084)! - Ship docs for coding agents in the package: `AGENTS.md` (also as `CLAUDE.md`) with the rules and a map of the guides,
  and `ai-docs/` with every SDK guide and policy page as Markdown, the API reference and type-checked examples. Agents
  read the docs that match the installed version from `node_modules/@namera-ai/sdk`.
- Updated dependencies []:
  - @namera-ai/contracts@2.0.1

## 2.0.0

### Major Changes

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - Namera v2: a rewrite on viem and Effect, with no compatibility with 1.x. This is a release candidate, and the
  contracts it uses are unaudited (internal security reviews only).
  
  - **One account:** Kernel 3.3 on EntryPoint 0.7, deployed through its factory or on an EOA through EIP-7702. Namera's
    contracts are deployed on Base, Sepolia, Base Sepolia, Arbitrum Sepolia and OP Sepolia.
  - **Two mirrored APIs:** the Promise API (`@namera-ai/sdk`) and the Effect API (`@namera-ai/sdk/effect`), with every
    module also importable on its own (`@namera-ai/sdk/Grant`), plus the `./node`, `./browser`, `./decorators` and
    `./otel` entries. `effect` (^4.1.5) and `viem` (^2.58.4) are peers. The SDK depends on the exact `ox` its viem
    uses (0.14.67), so an app bundles one ox: upgrade viem and the SDK together.
  - **Errors:** one `Data.TaggedError` class per failure family, with a tagged `reason`: `ChainError`, `AccountError`,
    `SessionError`, `GrantError`, `PolicyViolationError`, `KeystoreError`, `SessionKeyError`, `BundlerError`,
    `PaymasterError`, `CompatError` and `SerializationError`. Each carries viem's error fields, where it happened
    (`ChainError` has `method`, `chainId` and `url`) and a hint, never an endpoint's credentials. Raw viem and ox errors
    become a `ChainError` with the original as the `cause`. `NameraError` holds the union, `isNameraError` (safe across
    duplicate copies of the package) and `decode`.
  - `Session.now()` returns the current time in the seconds sessions use; the Effect form reads `Clock`.

### Minor Changes

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - Policies and sessions. `Policy.*` builders cover calls with conditions inferred from the ABI (`call`,
  `erc20Transfer`, `erc20Approve`, `nativeTransfer`, `anyCall`), spend, value, rate and gas limits, `approvals` with a
  cap per token, typed-data signing with field conditions, execution policies and custom policies. `Session.from`,
  `Session.expiresIn`, `Session.validate` (every problem with a stable code), `Session.describe`,
  `Session.getPermissionId` and `Session.toSmartSession`, which compiles a session to Namera's contracts. Failures are
  `SessionError` (`InvalidSession`).
  
  - Every session needs `Policy.gas` (`GAS_LIMIT_REQUIRED`): the agent sets the fees, which the account pays without a
    paymaster.
  - `Policy.spend` always counts approvals of its token, so approving then pulling can't bypass the budget.
  - A lower bound on an integer narrower than 256 bits also caps the word at the type's range.
  - `Session.validate` refuses a policy listed twice (`DUPLICATE_POLICY`). Given `paymaster` and `chainId`, it warns
    `SESSION_PERMIT_REQUIRED` for Circle's paymaster without a permit policy.

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - Keys and session keys for agents.
  
  - `Key`: a key's public half, with its addresses per chain namespace (`Key.address`, `Key.caip10`; `eip155` now,
    `tron` and `solana` reserved).
  - `Keystore`: stores that hold keys by curve (secp256k1, ed25519, p256) and sign inside the store. `memory`,
    `encryptedJson` (exported with `toJson`) and `from` (your own backend) work everywhere; `Keystore.file` and
    `Keystore.osKeychain` (with the optional peer `@napi-rs/keyring`) are in `@namera-ai/sdk/node`, and
    `Keystore.webCrypto` in `@namera-ai/sdk/browser`. `Keystore.toAccount` turns a secp256k1 key into a viem account.
  - The Effect API's `Keystore.CurrentKeystore` service carries a key store through a program's context:
    `Keystore.layer(store)`, `layerMemory` and `layerEncryptedJson(options)`, with `layerFile` and `layerOsKeychain` in
    `@namera-ai/sdk/effect/node` and `layerWebCrypto` in `@namera-ai/sdk/effect/browser`. Where an API takes both a
    store option and the service, the service wins.
  - `SessionKey.ecdsa` and `SessionKey.ecdsaThreshold` (up to 69 signers), checked by `ECDSASessionValidator`, and
    `SessionKey.passkey` and `SessionKey.passkeyThreshold` (up to 16 passkeys), checked by `WebAuthnValidator` from the
    session's own config; `SessionKey.toValidatorData`.
  - Failures are `KeystoreError` and `SessionKeyError`.

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - Kernel 3.3 accounts as viem `SmartAccount`s: `KernelAccount.from`, and `KernelAccount.fromEip7702` for an EOA
  delegated to Kernel, built on `SmartAccount.from`, which takes viem's `toSmartAccount` options.
  
  - Owners are local keys, JSON-RPC wallets or passkeys (viem's `WebAuthnAccount`, through Namera's `WebAuthnValidator`):
    one, or `{ passkeys, threshold }` for up to 16 passkeys of which `threshold` sign each operation.
    `SmartAccount.signUserOperations` signs user operations on several chains with one prompt per passkey, prepared with
    `SmartAccount.getMultichainStubSignature`.
  - New accounts install Smart Sessions and SessionHook in their deploying operation (`sessions`, default `true`), and
    deploy through ZeroDev's FactoryStaker, which is staked in the EntryPoint, so bundlers that enforce ERC-7562 accept
    the deploying operation.
  - `SmartAccount.detect` reads whether an address holds a Kernel 3.3 account (deployed or through EIP-7702) and whether
    sessions are installed; any other account is `unsupported`. `SmartAccount.fromAddress` connects to Kernel accounts
    other SDKs created. `SmartAccount.installSessions`, `installSessionsSync`, `installSessionsCalls` and
    `isSessionsInstalled`.
  - Owners after creation: `SmartAccount.getOwners`, and `addOwner`, `removeOwner`, `setThreshold`, `replaceOwner` and
    `addOwnerValidator`, each also as `…Calls` to batch and `…Sync` to wait.
  - Failures are `AccountError` (`NotSupported`, `SessionsNotInstalled`, `SigningFailed`, `InvalidOptions`,
    `ChainMismatch`, `OwnerNotFound`, `OwnerExists`, `ThresholdUnreachable`, `OperationNotSupported`).

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - Grants: a session the owner signed for an agent.
  
  - `Grant.create`, `prepare` and `from`: the owner signs the session's EIP-712 `MultiChainSession` through the account,
    once per chain (Kernel binds the chain in its ERC-1271 domain), and nothing is sent. `install` and `installSync`
    enable it on chain now; otherwise the agent's first operation does.
  - `Grant.verify` checks the session digests and the owner's signature (ERC-6492 for undeployed accounts).
    `serialize` and `parse` read and write canonical JSON or a compact `nmr1_` token, and `parse` refuses anything
    else, unknown fields included. `describe` lists what a grant allows.
  - After a grant: `revoke`, `revokeSync` and `revokeCalls` remove an enabled session, or revoke an unused grant's
    enable signature, on one chain or every chain. `update`, `updateSync` and `updateCalls` add and remove policies in
    place and revoke the old enable signature. Reads need no key: `getStatus`, `getRemainingLimit`, `isEnabled`,
    `getUsage` (operations from the EntryPoint's logs), `list` and `watchStatus`.
  - Failures are `GrantError` (`Malformed`, `VersionUnsupported`, `InvalidSignature`, `SignerMismatch`,
    `ChainNotCovered`, `DigestMismatch`, `PolicyNotFound`, `RemovalWidens`: removing a call policy while
    `Policy.anyCall` stays).

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - `Grant.toAccount`: the agent's viem smart account under a grant. It sends user operations through viem's bundler
  client on 2^16 parallel nonce lanes (the first enables the session, and deploys the account when its factory allows
  it), and signs typed data with ERC-7739 session signatures bound to the session's permission id. Before the session
  key signs, each operation and signature is checked against the session's policies, with the limits' usage read from
  the chain, and a breach is refused with `PolicyViolationError` (`CallNotAllowed`, `ArgumentRejected`,
  `SpendLimitExceeded`, `SessionRevoked`, …). `Grant.check` runs the same check without a key.

- [#94](https://github.com/thenamespace/namera/pull/94) [`b2b318a`](https://github.com/thenamespace/namera/commit/b2b318a4619725f0ef8fa75833d9320c7b9dc25d) Thanks [@envoy1084](https://github.com/envoy1084)! - `Grant.toProvider({ grant, signer, client, bundler, paymaster? })` (and the Effect API's `Grant.toProvider`) wraps the
  agent's account in an EIP-1193 provider for wagmi, viem's `custom` transport and other wallet-expecting tools. It
  answers the account and chain, EIP-5792 2.0.0 (`wallet_sendCalls` as one atomic user operation, with ERC-7677
  `paymasterService` sponsorship through `Paymaster.erc7677`; `wallet_getCallsStatus` with 100 pending, 200 confirmed,
  400 dropped and 500 reverted; `wallet_getCapabilities`), `eth_signTypedData_v4` with session signatures, and forwards
  reads to the client's node. Anything that would sign or send otherwise is refused with 4200, and policy refusals are
  4100 with `NameraError.toJSON(error)` as `data`.

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - Bundlers, paymasters and combinations, as viem configuration. `Bundler.pimlico`, `alchemy` (with Alchemy's bundler
  sponsorship), `candide`, `zerodev` (with UltraRelay), `etherspot` and `from` return `{ transport, userOperation }` for
  `createBundlerClient`: the vendor's endpoint for the client's chain, fees from the vendor's own method, and its
  estimate quirks. `Paymaster.pimlico`, `pimlicoErc20`, `alchemy`, `candide`, `zerodev`, `etherspot`, `circle` and
  `erc7677` return viem paymasters: stub requests with zeroed gas, missing paymaster gas filled in, signed fields never
  changed, and Circle's USDC permit signed by the account (the owner, or an agent's session key under a
  `Policy.signTypedData`).
  
  `Compat.check` and `Compat.matrix` hold the combination rules from Namera's live tests on Base Sepolia and Sepolia
  (`PAYMASTER_BUNDLER_BOUND`, `PAYMASTER_AGENT_UNSUPPORTED`, `SPONSORSHIP_BUNDLER_BOUND`, `EIP7702_UNSUPPORTED`,
  `SLOW_INCLUSION`, `SESSION_PERMIT_REQUIRED`, `NOT_ON_CHAIN`), and the bundler helpers refuse a combination that can't
  work with `CompatError` before signing (`strict: false` sends anyway). `NameraError.decode` turns bundler and
  paymaster failures into `PolicyViolationError`, `BundlerError` (`Rejected`, `Unsupported`, `Dropped`),
  `PaymasterError` (`Rejected`, `PolicyInactive`, `InsufficientBalance`, `BundlerBound`) and `CompatError`
  (`Incompatible`), with API keys kept out of every error.

- [#94](https://github.com/thenamespace/namera/pull/94) [`92c99b0`](https://github.com/thenamespace/namera/commit/92c99b07fb44c057b4fe3d53cc820edef5f3a45f) Thanks [@envoy1084](https://github.com/envoy1084)! - `@namera-ai/sdk/decorators`: `client.extend(nameraActions())` adds Namera's network functions under `client.namera`
  (`grant` and `account`), each bound to the client and forwarding to the standalone function. Public clients get the
  reads; bundler clients also get the owner operations (`grant.revoke`, `account.installSessions`, …), which are a type
  error on a public client. The decorator's types infer only whether the client has bundler actions, so decorating a
  client costs about 600 type instantiations.

- [#94](https://github.com/thenamespace/namera/pull/94) [`bbf02f5`](https://github.com/thenamespace/namera/commit/bbf02f592365a9136d940843d63e819c1137cce5) Thanks [@envoy1084](https://github.com/envoy1084)! - `@namera-ai/sdk/otel`: `Otel.install()` (Promise API) and `Otel.layer` (Effect API) send Namera's spans
  (`Namera.Grant.create`, `Namera.SmartAccount.detect`, …) to the app's global OpenTelemetry tracer provider, nested
  under the active span. Spans carry `namera.chain.id`, `namera.account.type` and `namera.grant.id`, never keys,
  signatures or URLs, and failures are recorded with URLs redacted, including those in a `ChainError`'s viem cause.
  `@effect/opentelemetry` and `@opentelemetry/api` are optional peers; without `./otel`, no span code is bundled.

- [#94](https://github.com/thenamespace/namera/pull/94) [`161e3b3`](https://github.com/thenamespace/namera/commit/161e3b333e0a77cfa81c475f6c5b2bcadac30c8f) Thanks [@envoy1084](https://github.com/envoy1084)! - `NameraError.toJSON(error)` and `NameraError.fromJSON(json)` send errors across process boundaries: plain, versioned
  JSON (`format: 1`) with the family and reason tags and fields, a `{ name, message }` summary of the cause and viem's
  error fields, never keys, signatures or URLs with credentials; read back as the same family and reason classes, so
  `instanceof`, the guards and `Effect.catchReason` work on the other side. Input that isn't a serialized error fails with
  the new `SerializationError` (`Malformed`, `VersionUnsupported`), which joins the `NameraError` union.

### Patch Changes

- [`7fb0d00`](https://github.com/thenamespace/namera/commit/7fb0d004ed5f30dafcd48abbbf40a29bbe08c93a) Thanks [@envoy1084](https://github.com/envoy1084)! - The package descriptions and READMEs describe the security status as AI-assisted internal audits, with fuzzing, invariant tests and symbolic proofs.

- [#102](https://github.com/thenamespace/namera/pull/102) [`bf8bc25`](https://github.com/thenamespace/namera/commit/bf8bc254562876a80a82a8325d5ff86a2abe92c0) Thanks [@envoy1084](https://github.com/envoy1084)! - Namera v2 is stable: `@namera-ai/sdk` and `@namera-ai/contracts` 2.0.0 publish under npm's `latest` tag, so
  `pnpm add @namera-ai/sdk` installs version 2. The contracts keep their `v1` labels and addresses on every deployed
  chain; from here, changed contract code ships under a new label. APIs marked `@stability experimental` can still change
  in a minor release.

- [#103](https://github.com/thenamespace/namera/pull/103) [`07ef9bb`](https://github.com/thenamespace/namera/commit/07ef9bb6495f66f633b50dba682e16bcceb98d43) Thanks [@envoy1084](https://github.com/envoy1084)! - `NameraError.decode` reads the EntryPoint code from Rundler's (Alchemy's bundler) refusals that don't print one: an
  account that can't pay its prefund decodes to `Rejected` with `aa: "AA21"`, and an invalid account signature to
  `aa: "AA24"`, as Alto and the other bundlers report them.

- [#94](https://github.com/thenamespace/namera/pull/94) [`0507663`](https://github.com/thenamespace/namera/commit/050766349a1c27512ff1d8c91b8c0d2d581a4604) Thanks [@envoy1084](https://github.com/envoy1084)! - **Upgrading from 2.0.0-rc.0.** The session contracts were redeployed at new addresses (see `@namera-ai/contracts`), so
  nothing made for the rc.0 contracts carries over. Upgrade `@namera-ai/sdk` and `@namera-ai/contracts` together, then:
  
  - **Re-create every grant** with `Grant.create`. `Grant.parse` and `Grant.toAccount` recognise an rc.0 grant with an
    ECDSA session key by its id and refuse it, before any request, with `GrantError` `Malformed`, the new
    `recreate: true` and a hint to create a new grant. An rc.0 grant with a **passkey** session key can't be told apart
    (that encoding didn't change): it still names the rc.0 contracts and won't work with this SDK, so re-create it by hand.
  - **Grants stay `version: 1`** through the release candidates; `isGrant`, `Grant.parse` and `Grant.toAccount` read and
    write version 1.
  - **New counterfactual addresses.** Kernel's `initData` installs Smart Sessions, so `KernelAccount.from` computes a
    different address for the same owner and `index` than rc.0 did. An account that rc.0 deployed keeps its address:
    pass it as `address`.
  - **Accounts that rc.0 deployed have rc.0's Smart Sessions installed**, and SessionHook refuses to bind a second Smart
    Sessions module (`InvalidInstall`), so `SmartAccount.installSessions` fails on them. The owner first uninstalls
    rc.0's modules in the same operation, which also ends every rc.0 session on the account:
  
    ```ts
    import { SessionHook } from "@namera-ai/contracts"
    import { SmartAccount } from "@namera-ai/sdk"
    import { encodeFunctionData, parseAbi } from "viem"
  
    const kernel = parseAbi(["function uninstallModule(uint256 moduleType, address module, bytes deInitData)"])
    const uninstall = (moduleType: bigint, module: `0x${string}`) => ({
      to: account.address,
      data: encodeFunctionData({ abi: kernel, functionName: "uninstallModule", args: [moduleType, module, "0x"] })
    })
  
    await bundler.sendUserOperation({
      calls: [
        uninstall(1n, "0x26e62071c25F003BA503898e0d716Cd98CEF6e80"), // rc.0's SmartSession (validator)
        uninstall(4n, SessionHook.v1.address), // SessionHook (hook), unchanged address
        ...SmartAccount.installSessionsCalls(account)
      ]
    })
    ```
  
  - **New limits:** up to 115 ECDSA session signers (69 before); an agent's first operation over ERC-7562's 8,192 bytes
    is refused with `GrantError` `EnableTooLarge` (enable it from the owner first, `Grant.install`); `Session.validate`
    reports `CONFIG_TOO_LARGE` past the new `ArgPolicy` and `SpendPolicy` limits; a `Policy.rateLimit` or `Policy.gas`
    budget above 2^207 − 1 counts as 2^207 − 1.
  - **New options:** `usageKey` on `Policy.rateLimit` and `Policy.gas`, `verificationGasLimit` on `Paymaster.circle`
    (now 300,000 by default), and `Grant.lanes`, `Grant.laneNonceKey` and `Grant.laneOf`.

- [#94](https://github.com/thenamespace/namera/pull/94) [`47af3f0`](https://github.com/thenamespace/namera/commit/47af3f0efd122fe0c13fc42239b08f71e5551def) Thanks [@envoy1084](https://github.com/envoy1084)! - Follows the cheaper session contracts (see `@namera-ai/contracts`): sessions enable for about 30% less gas and are used
  for 7–9% less.
  
  - **ECDSA session keys are packed** (`SessionKey.toValidatorData`: `threshold ‖ signers`, 21 bytes for 1-of-1) and take
    up to 115 signers.
  - **ENABLE operations are uncompressed.** The agent's first operation carries the whole session, so one over
    ERC-7562's 8,192-byte limit is refused before the session key signs, with the new `GrantError` reason
    `EnableTooLarge` (`size`, `max`): enable such a session from the owner first (`Grant.install`).
  - `Session.validate` reports `CONFIG_TOO_LARGE` for more than 32,767 `Policy.spend` limits, and for call conditions an
    `ArgPolicy` can't hold (offsets from 2^216 − 1, more than 65,535 words).

- [#94](https://github.com/thenamespace/namera/pull/94) [`0507663`](https://github.com/thenamespace/namera/commit/050766349a1c27512ff1d8c91b8c0d2d581a4604) Thanks [@envoy1084](https://github.com/envoy1084)! - `Policy.rateLimit` and `Policy.gas` take `usageKey` (32 non-zero bytes of hex): the limit is then counted with every
  session of the account configured with the same key and period, so renewing an agent (a new session and key, the same
  policies) no longer resets its daily count and gas. Each session checks the shared usage against its own budget; only
  the owner chooses keys, and usage stays per account. The pre-sign check, `Grant.getStatus` (each limit's new
  `usageKey`) and `Grant.check` read the shared counter, before the new session is enabled too. `Session.validate`
  refuses a malformed or zero key (`INVALID_DATA`).

- [#94](https://github.com/thenamespace/namera/pull/94) [`313dd7b`](https://github.com/thenamespace/namera/commit/313dd7b838ffc24f8019f3f0e1ae7e6171698a84) Thanks [@envoy1084](https://github.com/envoy1084)! - `Paymaster.circle` asks for 300,000 paymaster verification gas instead of 200,000, and takes `verificationGasLimit` to
  change it. Circle's check of an agent's permit (an ERC-1271 check through the session) measured 181,000 to 218,000 gas,
  so agents' operations could fail with AA33. Unused verification gas isn't charged (EntryPoint 0.7 penalises only
  unused call and postOp gas); it raises the operation's prefund, the permitted USDC (refunded) and `Policy.gas`'s
  worst-case count by 100,000 × `maxFeePerGas`. Overrides of the paymaster's gas after building it can go.

- [#94](https://github.com/thenamespace/namera/pull/94) [`b1861a4`](https://github.com/thenamespace/namera/commit/b1861a4c15ba42bb5994313487675c0ca95f6f36) Thanks [@envoy1084](https://github.com/envoy1084)! - New `Grant.laneNonceKey(lane)`, `Grant.laneOf(nonceKey)` and `Grant.lanes` (in both the Promise and the Effect entries):
  how a `Grant.toAccount` lane maps to Kernel's EntryPoint nonce key for Smart Sessions (`0x00 ‖ 0x01 ‖ SmartSession ‖
  lane`), so integrators no longer reimplement Kernel's nonce-key layout.

- [#94](https://github.com/thenamespace/namera/pull/94) [`b281fc9`](https://github.com/thenamespace/namera/commit/b281fc94905a3705e3685d8b2f88c80452f18a86) Thanks [@envoy1084](https://github.com/envoy1084)! - A session made without `sponsored: true` refuses every paymaster, and the SDK now says so:
  
  - the bundler helpers refuse an agent's account with a paymaster when its session isn't sponsored, before signing
    (`CompatError`, new code `SESSION_NOT_SPONSORED`, also in `Compat.check` and `Compat.matrix()`, version 2026-11-30);
  - `Session.validate(session, { paymaster })` warns `SESSION_NOT_SPONSORED`;
  - Smart Sessions' `PaymasterValidationNotEnabled` still decodes to `PolicyViolationError` `PaymasterNotAllowed`, whose
    message and hint now name the `sponsored: true` flag.

- [#94](https://github.com/thenamespace/namera/pull/94) [`5b8f8f4`](https://github.com/thenamespace/namera/commit/5b8f8f42537a177fd153536811e9c2b942a69927) Thanks [@envoy1084](https://github.com/envoy1084)! - `Keystore.from` is ready for managed signers (AWS or GCP KMS, Turnkey, Privy):
  
  - `create`, `list` and `remove` are optional; without them the store fails those with the new `KeystoreError`
    reason `Unsupported`. Keys a provider manages are used by id through `get`.
  - Public keys may be uncompressed, compressed, raw `x ‖ y` or SubjectPublicKeyInfo DER; they are checked to be on the
    curve (`InvalidKey`) and returned uncompressed. Before, a compressed key gave a wrong EVM address.
  - Signatures may be DER or 64 or 65 bytes: they are normalized to a low `s` (secp256k1 `v` recovered from the public
    key) and verified against the key (`InvalidSignature`), so KMS signatures work with `ECDSASessionValidator`.
  - Every operation receives an `AbortSignal`; `sign` also receives a `SignRequest` saying what the digest is of
    (`digest`, `message`, `typedData`, `transaction`, `authorization`). A provider holding a signature for approval fails
    with `KeystoreError.approvalRequired({ requestId })`.
  - `name` names a custom store in errors (`Store: kms (custom)`).
  - `Keystore.toJson` on a store other than `encryptedJson` now fails with `Unsupported` instead of `Unavailable`.

- [#94](https://github.com/thenamespace/namera/pull/94) [`d70f32b`](https://github.com/thenamespace/namera/commit/d70f32b798d91d2a95c8d0cfce9f70f2f3843df2) Thanks [@envoy1084](https://github.com/envoy1084)! - `Policy.spend` and `Policy.value` take a `usageKey`, as `Policy.rateLimit` and `Policy.gas` do: every session of the
  account configured with the same key shares the spending (per token and period) or the native value sent, each
  checking it against its own budget, so a renewed, rotated or second agent doesn't get a fresh budget. The check before
  signing, `Grant.getStatus` and `Grant.getRemainingLimit` read the shared counter, also before the new session is
  enabled. A session's spend limits share one key or none (`Session.validate`: `CONFLICTING_LIMITS`). Needs the
  redeployed `SpendPolicy` and `ValuePolicy`.

- [#94](https://github.com/thenamespace/namera/pull/94) [`3ab518b`](https://github.com/thenamespace/namera/commit/3ab518b4166c1a931195cbe73f0af18c117c9b30) Thanks [@envoy1084](https://github.com/envoy1084)! - Grant lifecycle helpers for owners:
  
  - `Grant.update` takes `validAfter` and `validUntil`, and `Grant.extend` / `extendSync` move a grant's window alone:
    the same session, agent and permission id, so its limits keep what they used.
  - `Grant.renew` / `renewSync` / `renewCalls` give a grant a new session key in one owner operation: the old session is
    removed and one with the same policies, a new key and a new permission id is enabled. Limits with a `usageKey` keep
    counting; a limit without one is refused with the new `GrantError` reason `UsageNotShared`, unless `resetUsage:
    true`.
  - `Grant.revokeAll` / `revokeAllSync` revoke every session Smart Sessions has enabled for the owner's account, grants
    at hand or not, plus the unused enable signatures of the `grants` passed: the panic button for a compromised agent.
  - The viem decorator's `client.namera.grant` has all six.

- [#94](https://github.com/thenamespace/namera/pull/94) [`32ddec5`](https://github.com/thenamespace/namera/commit/32ddec540858b4617d1adb22d903105bef40c405) Thanks [@envoy1084](https://github.com/envoy1084)! - `GrantRequest`: an agent asks an owner for a session. `GrantRequest.create({ session, account?, chainIds?, requester?,
  reason?, expiresAt? })` builds a request around the session the agent proposes (with its session key);
  `GrantRequest.serialize` writes canonical JSON or a compact `nmrq1_` token for a link or a QR code;
  `GrantRequest.parse` reads either back, checking every field and rebuilding the session (`GrantError` `Malformed` or
  `VersionUnsupported` otherwise); `GrantRequest.describe` puts it in plain language for the owner's review. The owner
  signs `request.session`, or a tightened one, with `Grant.create`.

- [#94](https://github.com/thenamespace/namera/pull/94) [`357f4d2`](https://github.com/thenamespace/namera/commit/357f4d20ef830ae1a208da565de38e0fc7c75445) Thanks [@envoy1084](https://github.com/envoy1084)! - `Session.fromErc7715(request, { gas, recipients?, usageKey?, sponsored?, validUntil? })` reads an ERC-7715 permission
  request (`wallet_requestExecutionPermissions`, the EIP's shape or MetaMask's Advanced Permissions) into a session for
  its session account, with the chain, the account asked for, the justification and whether adjustments are allowed.
  `native-token-allowance`, `native-token-periodic`, `erc20-token-allowance` and `erc20-token-periodic` become a transfer
  policy and a `Policy.value` or `Policy.spend` limit; streams, `token-approval-revocation` and other types are refused
  with the new problem code `UNSUPPORTED_PERMISSION`.

- [`9502d26`](https://github.com/thenamespace/namera/commit/9502d2694c18b35f608c519235f021618988b37f) Thanks [@envoy1084](https://github.com/envoy1084)! - `Policy.spend({ token: "0x3600…0000" })` (Arc's USDC) also counts native USDC sent by the session, so one budget
  covers both ways USDC moves on Arc; the check before signing counts it the same way. Spend limits count TIP-20
  `transferWithMemo` and `transferFromWithMemo` (Tempo) like `transfer` and `transferFrom`. Needs the new `SpendPolicy`.

- [`d12b328`](https://github.com/thenamespace/namera/commit/d12b328d545a01dbe6a33c14d5778b82ae67a3ba) Thanks [@envoy1084](https://github.com/envoy1084)! - Arc and Tempo, and the new launch chains:
  
  - `Session.validate` with `chainId`, and every grant on its chains: on Arc `Policy.value` is refused
    (`NATIVE_IS_TOKEN`; `Policy.spend` of USDC counts native sends), with a warning for native sends without a USDC
    spend limit; on Tempo `Policy.value` and `Policy.nativeTransfer` are refused (`NATIVE_VALUE_UNSUPPORTED`), and no
    `Policy.gas` is required, since only the bundler pays there.
  - Bundler helpers offer zero fees on Tempo and cap Arc's priority fee at 2 gwei instead of the vendor's `fast` quote.
    `Compat.check` refuses a paymaster on Tempo.
  - Owner and agent accounts set Tempo's gas limits themselves (bundler estimates fail there), keeping any the caller
    sets.
  - `Policy.erc20Transfer({ memo: true })` also allows TIP-20 `transferWithMemo` under the same conditions.
  - `Session.describe({ chainId })` names native amounts in the chain's currency (USDC, USD, POL, AVAX, ETH).
  - Alchemy's bundler and Gas Manager know Robinhood and Arc, mainnet and testnet.

- [`c4afed0`](https://github.com/thenamespace/namera/commit/c4afed0150f3a3204b64f81e0c3ce217604e4617) Thanks [@envoy1084](https://github.com/envoy1084)! - The README installs the SDK with `pnpm add @namera-ai/sdk@rc viem`: pnpm, npm and bun install the `effect` peer
  themselves. Yarn users still add `effect`.
- Updated dependencies [[`3fe2f85`](https://github.com/thenamespace/namera/commit/3fe2f856d9b2ae47df763b85d108ebbd6bbb22b2), [`7fb0d00`](https://github.com/thenamespace/namera/commit/7fb0d004ed5f30dafcd48abbbf40a29bbe08c93a), [`bf8bc25`](https://github.com/thenamespace/namera/commit/bf8bc254562876a80a82a8325d5ff86a2abe92c0), [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e), [`9502d26`](https://github.com/thenamespace/namera/commit/9502d2694c18b35f608c519235f021618988b37f), [`a346ade`](https://github.com/thenamespace/namera/commit/a346ade5ea40df543936ef7fef7b4d46d57a7068), [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e), [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e), [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e), [`0507663`](https://github.com/thenamespace/namera/commit/050766349a1c27512ff1d8c91b8c0d2d581a4604), [`0507663`](https://github.com/thenamespace/namera/commit/050766349a1c27512ff1d8c91b8c0d2d581a4604), [`0507663`](https://github.com/thenamespace/namera/commit/050766349a1c27512ff1d8c91b8c0d2d581a4604), [`adae518`](https://github.com/thenamespace/namera/commit/adae5184c8373cc08c90ddded4c637abd8870c2f), [`457fd92`](https://github.com/thenamespace/namera/commit/457fd92d2465cf6aac5adc8de72ed4e78e4bab6d)]:
  - @namera-ai/contracts@2.0.0

## 2.0.0-rc.3

### Patch Changes

- `Policy.spend({ token: "0x3600…0000" })` (Arc's USDC) also counts native USDC sent by the session, so one budget
  covers both ways USDC moves on Arc; the check before signing counts it the same way. Spend limits count TIP-20
  `transferWithMemo` and `transferFromWithMemo` (Tempo) like `transfer` and `transferFrom`. Needs the new `SpendPolicy`.

- Arc and Tempo, and the new launch chains:
  
  - `Session.validate` with `chainId`, and every grant on its chains: on Arc `Policy.value` is refused
    (`NATIVE_IS_TOKEN`; `Policy.spend` of USDC counts native sends), with a warning for native sends without a USDC
    spend limit; on Tempo `Policy.value` and `Policy.nativeTransfer` are refused (`NATIVE_VALUE_UNSUPPORTED`), and no
    `Policy.gas` is required, since only the bundler pays there.
  - Bundler helpers offer zero fees on Tempo and cap Arc's priority fee at 2 gwei instead of the vendor's `fast` quote.
    `Compat.check` refuses a paymaster on Tempo.
  - Owner and agent accounts set Tempo's gas limits themselves (bundler estimates fail there), keeping any the caller
    sets.
  - `Policy.erc20Transfer({ memo: true })` also allows TIP-20 `transferWithMemo` under the same conditions.
  - `Session.describe({ chainId })` names native amounts in the chain's currency (USDC, USD, POL, AVAX, ETH).
  - Alchemy's bundler and Gas Manager know Robinhood and Arc, mainnet and testnet.

- The README installs the SDK with `pnpm add @namera-ai/sdk@rc viem`: pnpm, npm and bun install the `effect` peer
  themselves. Yarn users still add `effect`.
- Updated dependencies [`0bdd7fd`, `3c878a8`]:
  - @namera-ai/contracts@2.0.0-rc.3

## 2.0.0-rc.2

### Patch Changes

- `Keystore.from` is ready for managed signers (AWS or GCP KMS, Turnkey, Privy):
  
  - `create`, `list` and `remove` are optional; without them the store fails those with the new `KeystoreError`
    reason `Unsupported`. Keys a provider manages are used by id through `get`.
  - Public keys may be uncompressed, compressed, raw `x ‖ y` or SubjectPublicKeyInfo DER; they are checked to be on the
    curve (`InvalidKey`) and returned uncompressed. Before, a compressed key gave a wrong EVM address.
  - Signatures may be DER or 64 or 65 bytes: they are normalized to a low `s` (secp256k1 `v` recovered from the public
    key) and verified against the key (`InvalidSignature`), so KMS signatures work with `ECDSASessionValidator`.
  - Every operation receives an `AbortSignal`; `sign` also receives a `SignRequest` saying what the digest is of
    (`digest`, `message`, `typedData`, `transaction`, `authorization`). A provider holding a signature for approval fails
    with `KeystoreError.approvalRequired({ requestId })`.
  - `name` names a custom store in errors (`Store: kms (custom)`).
  - `Keystore.toJson` on a store other than `encryptedJson` now fails with `Unsupported` instead of `Unavailable`.
- `Policy.spend` and `Policy.value` take a `usageKey`, as `Policy.rateLimit` and `Policy.gas` do: every session of the
  account configured with the same key shares the spending (per token and period) or the native value sent, each
  checking it against its own budget, so a renewed, rotated or second agent doesn't get a fresh budget. The check before
  signing, `Grant.getStatus` and `Grant.getRemainingLimit` read the shared counter, also before the new session is
  enabled. A session's spend limits share one key or none (`Session.validate`: `CONFLICTING_LIMITS`). Needs the
  redeployed `SpendPolicy` and `ValuePolicy`.
- Grant lifecycle helpers for owners:

  - `Grant.update` takes `validAfter` and `validUntil`, and `Grant.extend` / `extendSync` move a grant's window alone:
    the same session, agent and permission id, so its limits keep what they used.
  - `Grant.renew` / `renewSync` / `renewCalls` give a grant a new session key in one owner operation: the old session is
    removed and one with the same policies, a new key and a new permission id is enabled. Limits with a `usageKey` keep
    counting; a limit without one is refused with the new `GrantError` reason `UsageNotShared`, unless `resetUsage:
    true`.
  - `Grant.revokeAll` / `revokeAllSync` revoke every session Smart Sessions has enabled for the owner's account, grants
    at hand or not, plus the unused enable signatures of the `grants` passed: the panic button for a compromised agent.
  - The viem decorator's `client.namera.grant` has all six.
- `GrantRequest`: an agent asks an owner for a session. `GrantRequest.create({ session, account?, chainIds?, requester?,
  reason?, expiresAt? })` builds a request around the session the agent proposes (with its session key);
  `GrantRequest.serialize` writes canonical JSON or a compact `nmrq1_` token for a link or a QR code;
  `GrantRequest.parse` reads either back, checking every field and rebuilding the session (`GrantError` `Malformed` or
  `VersionUnsupported` otherwise); `GrantRequest.describe` puts it in plain language for the owner's review. The owner
  signs `request.session`, or a tightened one, with `Grant.create`.
- `Session.fromErc7715(request, { gas, recipients?, usageKey?, sponsored?, validUntil? })` reads an ERC-7715 permission
  request (`wallet_requestExecutionPermissions`, the EIP's shape or MetaMask's Advanced Permissions) into a session for
  its session account, with the chain, the account asked for, the justification and whether adjustments are allowed.
  `native-token-allowance`, `native-token-periodic`, `erc20-token-allowance` and `erc20-token-periodic` become a transfer
  policy and a `Policy.value` or `Policy.spend` limit; streams, `token-approval-revocation` and other types are refused
  with the new problem code `UNSUPPORTED_PERMISSION`.
- Updated dependencies [[`adae518`](https://github.com/thenamespace/namera/commit/adae5184c8373cc08c90ddded4c637abd8870c2f)]:
  - @namera-ai/contracts@2.0.0-rc.2

## 2.0.0-rc.1

### Patch Changes

- **Upgrading from 2.0.0-rc.0.** The session contracts were redeployed at new addresses (see `@namera-ai/contracts`), so
  nothing made for the rc.0 contracts carries over. Upgrade `@namera-ai/sdk` and `@namera-ai/contracts` together, then:
  
  - **Re-create every grant** with `Grant.create`. `Grant.parse` and `Grant.toAccount` recognise an rc.0 grant with an
    ECDSA session key by its id and refuse it, before any request, with `GrantError` `Malformed`, the new
    `recreate: true` and a hint to create a new grant. An rc.0 grant with a **passkey** session key can't be told apart
    (that encoding didn't change): it still names the rc.0 contracts and won't work with this SDK, so re-create it by hand.
  - **Grants stay `version: 1`** through the release candidates; `isGrant`, `Grant.parse` and `Grant.toAccount` read and
    write version 1.
  - **New counterfactual addresses.** Kernel's `initData` installs Smart Sessions, so `KernelAccount.from` computes a
    different address for the same owner and `index` than rc.0 did. An account that rc.0 deployed keeps its address:
    pass it as `address`.
  - **Accounts that rc.0 deployed have rc.0's Smart Sessions installed**, and SessionHook refuses to bind a second Smart
    Sessions module (`InvalidInstall`), so `SmartAccount.installSessions` fails on them. The owner first uninstalls
    rc.0's modules in the same operation, which also ends every rc.0 session on the account:
  
    ```ts
    import { SessionHook } from "@namera-ai/contracts"
    import { SmartAccount } from "@namera-ai/sdk"
    import { encodeFunctionData, parseAbi } from "viem"
  
    const kernel = parseAbi(["function uninstallModule(uint256 moduleType, address module, bytes deInitData)"])
    const uninstall = (moduleType: bigint, module: `0x${string}`) => ({
      to: account.address,
      data: encodeFunctionData({ abi: kernel, functionName: "uninstallModule", args: [moduleType, module, "0x"] })
    })
  
    await bundler.sendUserOperation({
      calls: [
        uninstall(1n, "0x26e62071c25F003BA503898e0d716Cd98CEF6e80"), // rc.0's SmartSession (validator)
        uninstall(4n, SessionHook.v1.address), // SessionHook (hook), unchanged address
        ...SmartAccount.installSessionsCalls(account)
      ]
    })
    ```
  
  - **New limits:** up to 115 ECDSA session signers (69 before); an agent's first operation over ERC-7562's 8,192 bytes
    is refused with `GrantError` `EnableTooLarge` (enable it from the owner first, `Grant.install`); `Session.validate`
    reports `CONFIG_TOO_LARGE` past the new `ArgPolicy` and `SpendPolicy` limits; a `Policy.rateLimit` or `Policy.gas`
    budget above 2^207 − 1 counts as 2^207 − 1.
  - **New options:** `usageKey` on `Policy.rateLimit` and `Policy.gas`, `verificationGasLimit` on `Paymaster.circle`
    (now 300,000 by default), and `Grant.lanes`, `Grant.laneNonceKey` and `Grant.laneOf`.

- Follows the cheaper session contracts (see `@namera-ai/contracts`): sessions enable for about 30% less gas and are used
  for 7–9% less.
  
  - **ECDSA session keys are packed** (`SessionKey.toValidatorData`: `threshold ‖ signers`, 21 bytes for 1-of-1) and take
    up to 115 signers.
  - **ENABLE operations are uncompressed.** The agent's first operation carries the whole session, so one over
    ERC-7562's 8,192-byte limit is refused before the session key signs, with the new `GrantError` reason
    `EnableTooLarge` (`size`, `max`): enable such a session from the owner first (`Grant.install`).
  - `Session.validate` reports `CONFIG_TOO_LARGE` for more than 32,767 `Policy.spend` limits, and for call conditions an
    `ArgPolicy` can't hold (offsets from 2^216 − 1, more than 65,535 words).

- `Policy.rateLimit` and `Policy.gas` take `usageKey` (32 non-zero bytes of hex): the limit is then counted with every
  session of the account configured with the same key and period, so renewing an agent (a new session and key, the same
  policies) no longer resets its daily count and gas. Each session checks the shared usage against its own budget; only
  the owner chooses keys, and usage stays per account. The pre-sign check, `Grant.getStatus` (each limit's new
  `usageKey`) and `Grant.check` read the shared counter, before the new session is enabled too. `Session.validate`
  refuses a malformed or zero key (`INVALID_DATA`).

- `Paymaster.circle` asks for 300,000 paymaster verification gas instead of 200,000, and takes `verificationGasLimit` to
  change it. Circle's check of an agent's permit (an ERC-1271 check through the session) measured 181,000 to 218,000 gas,
  so agents' operations could fail with AA33. Unused verification gas isn't charged (EntryPoint 0.7 penalises only
  unused call and postOp gas); it raises the operation's prefund, the permitted USDC (refunded) and `Policy.gas`'s
  worst-case count by 100,000 × `maxFeePerGas`. Overrides of the paymaster's gas after building it can go.

- New `Grant.laneNonceKey(lane)`, `Grant.laneOf(nonceKey)` and `Grant.lanes` (in both the Promise and the Effect entries):
  how a `Grant.toAccount` lane maps to Kernel's EntryPoint nonce key for Smart Sessions (`0x00 ‖ 0x01 ‖ SmartSession ‖
  lane`), so integrators no longer reimplement Kernel's nonce-key layout.

- A session made without `sponsored: true` refuses every paymaster, and the SDK now says so:
  
  - the bundler helpers refuse an agent's account with a paymaster when its session isn't sponsored, before signing
    (`CompatError`, new code `SESSION_NOT_SPONSORED`, also in `Compat.check` and `Compat.matrix()`, version 2026-11-30);
  - `Session.validate(session, { paymaster })` warns `SESSION_NOT_SPONSORED`;
  - Smart Sessions' `PaymasterValidationNotEnabled` still decodes to `PolicyViolationError` `PaymasterNotAllowed`, whose
    message and hint now name the `sponsored: true` flag.
- Updated dependencies [`0507663`, `0507663`, `0507663`]:
  - @namera-ai/contracts@2.0.0-rc.1

## 2.0.0-rc.0

### Major Changes

- Namera v2: a rewrite on viem and Effect, with no compatibility with 1.x. This is a release candidate, and the
  contracts it uses are unaudited (internal security reviews only).
  
  - **One account:** Kernel 3.3 on EntryPoint 0.7, deployed through its factory or on an EOA through EIP-7702. Namera's
    contracts are deployed on Base, Sepolia, Base Sepolia, Arbitrum Sepolia and OP Sepolia.
  - **Two mirrored APIs:** the Promise API (`@namera-ai/sdk`) and the Effect API (`@namera-ai/sdk/effect`), with every
    module also importable on its own (`@namera-ai/sdk/Grant`), plus the `./node`, `./browser`, `./decorators` and
    `./otel` entries. `effect` (^4.1.5) and `viem` (^2.58.4) are peers. The SDK depends on the exact `ox` its viem
    uses (0.14.67), so an app bundles one ox: upgrade viem and the SDK together.
  - **Errors:** one `Data.TaggedError` class per failure family, with a tagged `reason`: `ChainError`, `AccountError`,
    `SessionError`, `GrantError`, `PolicyViolationError`, `KeystoreError`, `SessionKeyError`, `BundlerError`,
    `PaymasterError`, `CompatError` and `SerializationError`. Each carries viem's error fields, where it happened
    (`ChainError` has `method`, `chainId` and `url`) and a hint, never an endpoint's credentials. Raw viem and ox errors
    become a `ChainError` with the original as the `cause`. `NameraError` holds the union, `isNameraError` (safe across
    duplicate copies of the package) and `decode`.
  - `Session.now()` returns the current time in the seconds sessions use; the Effect form reads `Clock`.

### Minor Changes

- Policies and sessions. `Policy.*` builders cover calls with conditions inferred from the ABI (`call`,
  `erc20Transfer`, `erc20Approve`, `nativeTransfer`, `anyCall`), spend, value, rate and gas limits, `approvals` with a
  cap per token, typed-data signing with field conditions, execution policies and custom policies. `Session.from`,
  `Session.expiresIn`, `Session.validate` (every problem with a stable code), `Session.describe`,
  `Session.getPermissionId` and `Session.toSmartSession`, which compiles a session to Namera's contracts. Failures are
  `SessionError` (`InvalidSession`).
  
  - Every session needs `Policy.gas` (`GAS_LIMIT_REQUIRED`): the agent sets the fees, which the account pays without a
    paymaster.
  - `Policy.spend` always counts approvals of its token, so approving then pulling can't bypass the budget.
  - A lower bound on an integer narrower than 256 bits also caps the word at the type's range.
  - `Session.validate` refuses a policy listed twice (`DUPLICATE_POLICY`). Given `paymaster` and `chainId`, it warns
    `SESSION_PERMIT_REQUIRED` for Circle's paymaster without a permit policy.

- Keys and session keys for agents.
  
  - `Key`: a key's public half, with its addresses per chain namespace (`Key.address`, `Key.caip10`; `eip155` now,
    `tron` and `solana` reserved).
  - `Keystore`: stores that hold keys by curve (secp256k1, ed25519, p256) and sign inside the store. `memory`,
    `encryptedJson` (exported with `toJson`) and `from` (your own backend) work everywhere; `Keystore.file` and
    `Keystore.osKeychain` (with the optional peer `@napi-rs/keyring`) are in `@namera-ai/sdk/node`, and
    `Keystore.webCrypto` in `@namera-ai/sdk/browser`. `Keystore.toAccount` turns a secp256k1 key into a viem account.
  - The Effect API's `Keystore.CurrentKeystore` service carries a key store through a program's context:
    `Keystore.layer(store)`, `layerMemory` and `layerEncryptedJson(options)`, with `layerFile` and `layerOsKeychain` in
    `@namera-ai/sdk/effect/node` and `layerWebCrypto` in `@namera-ai/sdk/effect/browser`. Where an API takes both a
    store option and the service, the service wins.
  - `SessionKey.ecdsa` and `SessionKey.ecdsaThreshold` (up to 69 signers), checked by `ECDSASessionValidator`, and
    `SessionKey.passkey` and `SessionKey.passkeyThreshold` (up to 16 passkeys), checked by `WebAuthnValidator` from the
    session's own config; `SessionKey.toValidatorData`.
  - Failures are `KeystoreError` and `SessionKeyError`.

- Kernel 3.3 accounts as viem `SmartAccount`s: `KernelAccount.from`, and `KernelAccount.fromEip7702` for an EOA
  delegated to Kernel, built on `SmartAccount.from`, which takes viem's `toSmartAccount` options.
  
  - Owners are local keys, JSON-RPC wallets or passkeys (viem's `WebAuthnAccount`, through Namera's `WebAuthnValidator`):
    one, or `{ passkeys, threshold }` for up to 16 passkeys of which `threshold` sign each operation.
    `SmartAccount.signUserOperations` signs user operations on several chains with one prompt per passkey, prepared with
    `SmartAccount.getMultichainStubSignature`.
  - New accounts install Smart Sessions and SessionHook in their deploying operation (`sessions`, default `true`), and
    deploy through ZeroDev's FactoryStaker, which is staked in the EntryPoint, so bundlers that enforce ERC-7562 accept
    the deploying operation.
  - `SmartAccount.detect` reads whether an address holds a Kernel 3.3 account (deployed or through EIP-7702) and whether
    sessions are installed; any other account is `unsupported`. `SmartAccount.fromAddress` connects to Kernel accounts
    other SDKs created. `SmartAccount.installSessions`, `installSessionsSync`, `installSessionsCalls` and
    `isSessionsInstalled`.
  - Owners after creation: `SmartAccount.getOwners`, and `addOwner`, `removeOwner`, `setThreshold`, `replaceOwner` and
    `addOwnerValidator`, each also as `…Calls` to batch and `…Sync` to wait.
  - Failures are `AccountError` (`NotSupported`, `SessionsNotInstalled`, `SigningFailed`, `InvalidOptions`,
    `ChainMismatch`, `OwnerNotFound`, `OwnerExists`, `ThresholdUnreachable`, `OperationNotSupported`).

- Grants: a session the owner signed for an agent.
  
  - `Grant.create`, `prepare` and `from`: the owner signs the session's EIP-712 `MultiChainSession` through the account,
    once per chain (Kernel binds the chain in its ERC-1271 domain), and nothing is sent. `install` and `installSync`
    enable it on chain now; otherwise the agent's first operation does.
  - `Grant.verify` checks the session digests and the owner's signature (ERC-6492 for undeployed accounts).
    `serialize` and `parse` read and write canonical JSON or a compact `nmr1_` token, and `parse` refuses anything
    else, unknown fields included. `describe` lists what a grant allows.
  - After a grant: `revoke`, `revokeSync` and `revokeCalls` remove an enabled session, or revoke an unused grant's
    enable signature, on one chain or every chain. `update`, `updateSync` and `updateCalls` add and remove policies in
    place and revoke the old enable signature. Reads need no key: `getStatus`, `getRemainingLimit`, `isEnabled`,
    `getUsage` (operations from the EntryPoint's logs), `list` and `watchStatus`.
  - Failures are `GrantError` (`Malformed`, `VersionUnsupported`, `InvalidSignature`, `SignerMismatch`,
    `ChainNotCovered`, `DigestMismatch`, `PolicyNotFound`, `RemovalWidens`: removing a call policy while
    `Policy.anyCall` stays).

- `Grant.toAccount`: the agent's viem smart account under a grant. It sends user operations through viem's bundler
  client on 2^16 parallel nonce lanes (the first enables the session, and deploys the account when its factory allows
  it), and signs typed data with ERC-7739 session signatures bound to the session's permission id. Before the session
  key signs, each operation and signature is checked against the session's policies, with the limits' usage read from
  the chain, and a breach is refused with `PolicyViolationError` (`CallNotAllowed`, `ArgumentRejected`,
  `SpendLimitExceeded`, `SessionRevoked`, …). `Grant.check` runs the same check without a key.

- `Grant.toProvider({ grant, signer, client, bundler, paymaster? })` (and the Effect API's `Grant.toProvider`) wraps the
  agent's account in an EIP-1193 provider for wagmi, viem's `custom` transport and other wallet-expecting tools. It
  answers the account and chain, EIP-5792 2.0.0 (`wallet_sendCalls` as one atomic user operation, with ERC-7677
  `paymasterService` sponsorship through `Paymaster.erc7677`; `wallet_getCallsStatus` with 100 pending, 200 confirmed,
  400 dropped and 500 reverted; `wallet_getCapabilities`), `eth_signTypedData_v4` with session signatures, and forwards
  reads to the client's node. Anything that would sign or send otherwise is refused with 4200, and policy refusals are
  4100 with `NameraError.toJSON(error)` as `data`.

- Bundlers, paymasters and combinations, as viem configuration. `Bundler.pimlico`, `alchemy` (with Alchemy's bundler
  sponsorship), `candide`, `zerodev` (with UltraRelay), `etherspot` and `from` return `{ transport, userOperation }` for
  `createBundlerClient`: the vendor's endpoint for the client's chain, fees from the vendor's own method, and its
  estimate quirks. `Paymaster.pimlico`, `pimlicoErc20`, `alchemy`, `candide`, `zerodev`, `etherspot`, `circle` and
  `erc7677` return viem paymasters: stub requests with zeroed gas, missing paymaster gas filled in, signed fields never
  changed, and Circle's USDC permit signed by the account (the owner, or an agent's session key under a
  `Policy.signTypedData`).
  
  `Compat.check` and `Compat.matrix` hold the combination rules from Namera's live tests on Base Sepolia and Sepolia
  (`PAYMASTER_BUNDLER_BOUND`, `PAYMASTER_AGENT_UNSUPPORTED`, `SPONSORSHIP_BUNDLER_BOUND`, `EIP7702_UNSUPPORTED`,
  `SLOW_INCLUSION`, `SESSION_PERMIT_REQUIRED`, `NOT_ON_CHAIN`), and the bundler helpers refuse a combination that can't
  work with `CompatError` before signing (`strict: false` sends anyway). `NameraError.decode` turns bundler and
  paymaster failures into `PolicyViolationError`, `BundlerError` (`Rejected`, `Unsupported`, `Dropped`),
  `PaymasterError` (`Rejected`, `PolicyInactive`, `InsufficientBalance`, `BundlerBound`) and `CompatError`
  (`Incompatible`), with API keys kept out of every error.

- `@namera-ai/sdk/decorators`: `client.extend(nameraActions())` adds Namera's network functions under `client.namera`
  (`grant` and `account`), each bound to the client and forwarding to the standalone function. Public clients get the
  reads; bundler clients also get the owner operations (`grant.revoke`, `account.installSessions`, …), which are a type
  error on a public client. The decorator's types infer only whether the client has bundler actions, so decorating a
  client costs about 600 type instantiations.

- `@namera-ai/sdk/otel`: `Otel.install()` (Promise API) and `Otel.layer` (Effect API) send Namera's spans
  (`Namera.Grant.create`, `Namera.SmartAccount.detect`, …) to the app's global OpenTelemetry tracer provider, nested
  under the active span. Spans carry `namera.chain.id`, `namera.account.type` and `namera.grant.id`, never keys,
  signatures or URLs, and failures are recorded with URLs redacted, including those in a `ChainError`'s viem cause.
  `@effect/opentelemetry` and `@opentelemetry/api` are optional peers; without `./otel`, no span code is bundled.

- `NameraError.toJSON(error)` and `NameraError.fromJSON(json)` send errors across process boundaries: plain, versioned
  JSON (`format: 1`) with the family and reason tags and fields, a `{ name, message }` summary of the cause and viem's
  error fields, never keys, signatures or URLs with credentials; read back as the same family and reason classes, so
  `instanceof`, the guards and `Effect.catchReason` work on the other side. Input that isn't a serialized error fails with
  the new `SerializationError` (`Malformed`, `VersionUnsupported`), which joins the `NameraError` union.

### Patch Changes

- Updated dependencies [`6b33b78`, `6b33b78`, `6b33b78`, `6b33b78`]:
  - @namera-ai/contracts@2.0.0-rc.0
