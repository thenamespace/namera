# @namera-ai/contracts

## 2.0.1

No changes in this release.

## 2.0.0

### Minor Changes

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - First release: the ABIs, CREATE2 addresses and deployment records of Namera's v2 contracts, deployed and verified
  (Sourcify and Etherscan) at the same address on Base, Sepolia, Base Sepolia, Arbitrum Sepolia and OP Sepolia. The
  contracts are unaudited: they have had internal security reviews only.
  
  - Each contract is a namespace with one export per version (`SmartSession.v1`: `abi`, `address`, and `deployments` by
    chain id). Each part is also its own export, `abiV1`, `errorsV1` (the ABI's error fragments), `addressV1` (a
    literal type) and `deploymentsV1`, so a bundle that imports `@namera-ai/contracts/SmartSession` keeps only what it
    uses. `Contract.Version`, `Contract.Deployment` and `Contract.Compiler` type them.
  - `External`: the addresses of the contracts Namera builds on, by version: EntryPoint 0.7, and Kernel 3.3's factory,
    ZeroDev's staked FactoryStaker, the implementation and the ECDSA validator.

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - `SmartSession`, Namera's session-key validator (Apache-2.0, documented in the contracts README), with
  `ECDSASessionValidator` (k-of-n session signers) and `WebAuthnValidator`. Smart Sessions installs on Kernel 3.3
  (EntryPoint 0.7, deployed or through EIP-7702) only, and refuses any account whose `accountId()` isn't
  `kernel.advanced.v0.3.3` (`UnsupportedAccount`).
  
  - Sessions carry an owner-signed validity window (`validAfter`, `validUntil`). Session-key signatures bind the
    permission id (`keccak256(abi.encode(userOpHash, permissionId))`, and the same for ERC-1271 hashes), so a signed
    operation can't be moved to another session of the same key.
  - ERC-1271 session signatures (ERC-7739, over Kernel's wrapped hash) carry the signed struct's EIP-712 data, checked
    against the hash, for policies implementing `I1271TypedDataPolicy`.
  - Removing a session, every reconfiguration, and uninstalling or reinstalling the module spend unused enable
    signatures (`getNonce` is `epoch ‖ counter`). A session enabled in ENABLE mode emits `NonceIterated` and
    `SessionCreated`.
  - The fallback action (any call) never reaches the account, Smart Sessions, the EntryPoint or the account's installed
    validators and executors. It also refuses module lifecycle and hook functions (`onInstall`, `onUninstall`,
    `preCheck`, `postCheck`) on any target, and calldata ending in the account's or the EntryPoint's address.
  - Also refused: a policy or an action listed twice, calldata of 1 to 3 bytes or starting with the value selector, a
    policy answer that isn't exactly one word, an account asking about itself, and high-s ECDSA session signatures.
    Every set holds at most 127 entries (ERC-7562), and a validator config up to 2,304 bytes (16 passkeys or 69 ECDSA
    signers).
  - `WebAuthnValidator` is Namera's ERC-7579 validator for passkey owners on Kernel, and the stateless passkey verifier
    for session keys. An account holds up to 16 passkeys with a threshold (`addPasskey`, `removePasskey`,
    `setThreshold`). ERC-1271 signatures are bound to the account and chain (`replaySafeHash`), and a multichain mode
    lets one assertion approve user operations on several chains (`multichainChallenge`). P-256 is verified through
    the RIP-7212 / EIP-7951 precompile or in Solidity, as the signer chooses.

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - The launch policies. They are immutable and admin-free, and one deployment serves every account:
  
  - `AllowPolicy`: a call allowed without conditions;
  - `ArgPolicy`: conditions on static argument words and the call's value;
  - `ApprovalPolicy`: allowed spenders and a cap per token for ERC-20 and Permit2 `approve`
    (`(address[] spenders, (address token, uint256 maxAmount)[] caps)`), refusing `increaseAllowance`, a zero token
    and a token capped twice;
  - `SpendPolicy`: ERC-20 budgets per token and period across every call, counting transfers and approvals (Permit2's
    included) and refusing any other function of a limited token;
  - `ValuePolicy`, `RateLimitPolicy` and `GasPolicy`: native-currency, operation-count and gas-cost budgets per period;
  - `SignaturePolicy`: which contracts may verify the session's signatures, with conditions on single fields of the
    signed typed data (a permit's spender and value).
  
  ERC-7562 bans `TIMESTAMP` during validation, so a limit charges the epoch-aligned period containing a time the agent
  appends to the calldata, and returns the period's bounds for the EntryPoint to enforce. Limit policies have a `usage`
  view of the latest period. Budgets are capped at 2^208 − 1, periods and stated times stay below 2^47, and a token
  can't have two limits for one period. The contracts README lists what the limits can't see.

- [#94](https://github.com/thenamespace/namera/pull/94) [`6b33b78`](https://github.com/thenamespace/namera/commit/6b33b7876f056732bdfc4e612d3d49b2a30fd87e) Thanks [@envoy1084](https://github.com/envoy1084)! - `SessionHook`: execution policies for sessions, which run around a session operation's calls and can check what it
  did. A session lists up to 8 execution policies (contracts implementing `IExecutionPolicy`) in `SessionHook`'s user
  operation policy data, so the owner's signature covers them. Kernel binds the hook to Smart Sessions' validation
  (install data `abi.encode(address smartSession)`, read back with `getSmartSession(account)`) and runs session
  operations through `executeUserOp`; a session operation names its session in a tag at the end of its calldata.
  
  The hook refuses a different reinstall, install or uninstall during a session operation, and session calls to the
  hook, the account, Smart Sessions, the EntryPoint or the session's execution policies, and it holds its lock through
  the policies' `postCheck`. `ExecutionPolicyBase` (Solidity source) is a starting point for writing execution
  policies.

### Patch Changes

- [#102](https://github.com/thenamespace/namera/pull/102) [`3fe2f85`](https://github.com/thenamespace/namera/commit/3fe2f856d9b2ae47df763b85d108ebbd6bbb22b2) Thanks [@envoy1084](https://github.com/envoy1084)! - Deployment records for every contract on Ethereum mainnet, verified on Sourcify and Etherscan.

- [`7fb0d00`](https://github.com/thenamespace/namera/commit/7fb0d004ed5f30dafcd48abbbf40a29bbe08c93a) Thanks [@envoy1084](https://github.com/envoy1084)! - The package descriptions and READMEs describe the security status as AI-assisted internal audits, with fuzzing, invariant tests and symbolic proofs.

- [#102](https://github.com/thenamespace/namera/pull/102) [`bf8bc25`](https://github.com/thenamespace/namera/commit/bf8bc254562876a80a82a8325d5ff86a2abe92c0) Thanks [@envoy1084](https://github.com/envoy1084)! - Namera v2 is stable: `@namera-ai/sdk` and `@namera-ai/contracts` 2.0.0 publish under npm's `latest` tag, so
  `pnpm add @namera-ai/sdk` installs version 2. The contracts keep their `v1` labels and addresses on every deployed
  chain; from here, changed contract code ships under a new label. APIs marked `@stability experimental` can still change
  in a minor release.

- [`9502d26`](https://github.com/thenamespace/namera/commit/9502d2694c18b35f608c519235f021618988b37f) Thanks [@envoy1084](https://github.com/envoy1084)! - `SpendPolicy` counts Arc's native USDC and Tempo's memo transfers:
  
  - A limit gains `countNative` and `nativeShift`: with `countNative`, every call's native value counts against the
    limit as `ceil(value / 10^nativeShift)` units of its token. On Arc, USDC is one balance through the native currency
    (18 decimals) and the ERC-20 at `0x3600…0000` (6 decimals); a limit on that ERC-20 with `nativeShift` 12 is one
    budget for both. `nativeShift` is at most 30, and 0 without `countNative`. The `Limit` tuple is now `(address token,
    uint256 amount, uint256 period, bool countApprovals, bool countNative, uint8 nativeShift)`.
  - TIP-20's `transferWithMemo` and `transferFromWithMemo` count like `transfer` and `transferFrom`.
  - A batch whose amounts no budget can hold now fails the budget instead of reverting the check.
  - New bytecode, so a new `SpendPolicy` address under the same `v1` label.
  - A configuration without limits is refused (`InvalidLimit(0)`): an empty unkeyed limit list used to allow every
    spend.

- [`a346ade`](https://github.com/thenamespace/namera/commit/a346ade5ea40df543936ef7fef7b4d46d57a7068) Thanks [@envoy1084](https://github.com/envoy1084)! - Deployment records for Arbitrum One, OP Mainnet, Polygon, Avalanche C-Chain, Robinhood Chain, Arc and Tempo, and for
  Polygon Amoy, Avalanche Fuji, Robinhood testnet, Arc testnet and Tempo testnet: every contract. The new `SpendPolicy`
  is recorded on Base, Sepolia, Base Sepolia, Arbitrum Sepolia and OP Sepolia.

- [#94](https://github.com/thenamespace/namera/pull/94) [`0507663`](https://github.com/thenamespace/namera/commit/050766349a1c27512ff1d8c91b8c0d2d581a4604) Thanks [@envoy1084](https://github.com/envoy1084)! - New contracts for 2.0.0-rc.1. `SmartSession`, `ECDSASessionValidator` and the seven packed policies changed bytecode, so
  their CREATE2 addresses (`addressV1`) are new; they are deployed and recorded at the same address on Base, Sepolia,
  Base Sepolia, Arbitrum Sepolia and OP Sepolia. Labels and versions stay `v1`.
  
  | Contract                | 2.0.0-rc.1 address                           |
  | ----------------------- | -------------------------------------------- |
  | `SmartSession`          | `0x32651a86C9da0C494f6DE9F0A681c5f083f999f4` |
  | `ECDSASessionValidator` | `0xd26719b4D7F8E6D9De598A70AE73e864C114ca72` |
  | `AllowPolicy`           | `0xd2d2fb17d1893f632cBE0a41c2478029F7Cb1a5c` |
  | `ArgPolicy`             | `0x5c12812bE8997f12572f6703Ddd9DE99823e6E6c` |
  | `ApprovalPolicy`        | `0xCD61C853bA1CC646BE4081b1C2BaA4e52361275E` |
  | `SpendPolicy`           | `0xCfdEA9DE48Bb0dF04558e96fCbBB04d4682f4CD5` |
  | `ValuePolicy`           | `0x51A4B5AC72126f99e184C66d0FBF61c0f15738CF` |
  | `RateLimitPolicy`       | `0x0d7D46FE986c05b19f541b3F1F633a2236aD261e` |
  | `GasPolicy`             | `0x58FA6Ddd566d0BE633d7e1e9Cc716e96ffa3AD7d` |
  
  `SessionHook`, `SignaturePolicy` and `WebAuthnValidator` are unchanged and keep their addresses. The 2.0.0-rc.0
  contracts stay deployed, but this package no longer lists them: sessions enabled on them keep working there until the
  account removes them (see `@namera-ai/sdk`'s notes for moving an account over).

- [#94](https://github.com/thenamespace/namera/pull/94) [`0507663`](https://github.com/thenamespace/namera/commit/050766349a1c27512ff1d8c91b8c0d2d581a4604) Thanks [@envoy1084](https://github.com/envoy1084)! - Cheaper sessions: Smart Sessions, the ECDSA session validator and the packed policies store and decode less. Measured on
  Kernel 3.3 (`contracts/snapshots/GasPaths.json`), per one-operation bundle:
  
  | Path                                      | 2.0.0-rc.0 | 2.0.0-rc.1 |
  | ----------------------------------------- | ---------- | ---------- |
  | ENABLE, 1 policy (transfer1)              | 833,630    | 594,854    |
  | ENABLE, 3 policies (transfer3)            | 1,161,869  | 794,835    |
  | ENABLE, 6 policies (swap6)                | 1,691,352  | 1,181,877  |
  | First operation (deploy + ENABLE)         | 1,465,110  | 1,100,542  |
  | USE, 1 policy                             | 210,725    | 195,079    |
  | USE, 3 policies                           | 257,734    | 235,764    |
  | USE, 6 policies                           | 368,971    | 340,834    |
  | `removeSession`, 3 policies (direct call) | 127,530    | 73,915     |
  
  - **ENABLE payloads are uncompressed**: `0x01 ‖ abi.encode(EnableSession, sessionKeySignature)`, no FastLZ.
  - **ECDSA session keys are packed**: `ECDSASessionValidator` reads `uint8 threshold ‖ signer (20 bytes) × n`, up to
    115 signers. The config is hashed into the permission id, so every ECDSA permission id changes.
  - **Policy configurations carry no length word** (`PackedPolicyBase`). New limits: `ArgPolicy` offsets below 2^216 − 1
    and at most 65,535 words per configuration, at most 32,767 `SpendPolicy` limits. A packed configuration that isn't
    whole words, or that the policy's `_wordCount` doesn't read back exactly, is refused with the new error
    `InvalidPackedConfig`, so a policy built on the base can't read an earlier, longer configuration's words.
  - `PolicyBase` is open for extension: `initializeWithMultiplexer` and `_config` are virtual, and `_pack` may write
    state (a configuration kept in a data contract, which must exist before an ENABLE-mode operation uses it).
  - The session record (validator, validity window, paymaster permit) and the policy lists take fewer slots.
  
  ABIs and events are otherwise unchanged.

- [#94](https://github.com/thenamespace/namera/pull/94) [`0507663`](https://github.com/thenamespace/namera/commit/050766349a1c27512ff1d8c91b8c0d2d581a4604) Thanks [@envoy1084](https://github.com/envoy1084)! - `RateLimitPolicy` and `GasPolicy` take an optional usage key. `initData` is exactly two words, `abi.encode(budget,
  period)` as before, or three, `abi.encode(budget, period, bytes32 usageKey)`: the limit then counts under `(usageKey,
  multiplexer)` for the account instead of under the session's configuration, so the account's sessions with the same
  key and period share one count or gas budget (a renewed agent keeps its day), each checked against its own budget. Any
  other length and the zero key are refused with `InvalidLimit(0)`.
  
  - New view `usageOfKey(usageKey, multiplexer, account, tag, period, time)`; `usage` reads a keyed session's shared
    counter.
  - Budgets of these two policies clamp at 2^207 − 1 (bit 207 marks a keyed configuration).
  - An operation counts when it is validated, so one whose execution fails still counts, under a key for every session
    sharing it. The largest budget under a key is the real limit for the sessions with smaller ones.
  - Gas: a keyed policy costs about 2,100 more per USE (its key's slot) and one more stored word to enable.

- [#94](https://github.com/thenamespace/namera/pull/94) [`adae518`](https://github.com/thenamespace/namera/commit/adae5184c8373cc08c90ddded4c637abd8870c2f) Thanks [@envoy1084](https://github.com/envoy1084)! - Every contract source, `SmartSession` included, is now Apache-2.0; the AGPL-3.0 and LGPL-3.0 files are gone. Third-party
  MIT notices (OpenZeppelin, Solady) are in the contracts README. Bytecode and addresses are unchanged.

- [#94](https://github.com/thenamespace/namera/pull/94) [`457fd92`](https://github.com/thenamespace/namera/commit/457fd92d2465cf6aac5adc8de72ed4e78e4bab6d) Thanks [@envoy1084](https://github.com/envoy1084)! - `SpendPolicy` and `ValuePolicy` take an optional usage key, as `RateLimitPolicy` and `GasPolicy` do: every session of
  an account configured with the same key shares the spending, each checking it against its own limits, so a renewed,
  rotated or second agent doesn't get a fresh budget.
  
  - `SpendPolicy`: `initData` is `abi.encode(Limit[])` or `abi.encode(Limit[], bytes32 usageKey)` (a non-zero key and
    at least one limit), held to their exact lengths. `usageOfKey(usageKey, multiplexer, account, tag, period, time)`
    reads the shared spending of a token (`tag` is the token's address as a word).
  - `ValuePolicy`: `abi.encode(uint256 amount, uint256 period)` or `abi.encode(uint256 amount, uint256 period, bytes32
    usageKey)`; any other length is refused.
  - Both have new bytecode, so new addresses, deployed and recorded on Base, Sepolia, Base Sepolia, Arbitrum Sepolia and
    OP Sepolia: `SpendPolicy` `0x22f3bdaB649723bA20Ed5ecfFC758A64644Fa567`, `ValuePolicy`
    `0xeb186EFBE61F3258d823C20C0A45CB7Fd0e59a28`. Sessions made with the earlier addresses need re-creating.
    `RateLimitPolicy`, `GasPolicy` and the other contracts are unchanged and keep their addresses.

## 2.0.0-rc.3

### Patch Changes

- `SpendPolicy` counts Arc's native USDC and Tempo's memo transfers:
  
  - A limit gains `countNative` and `nativeShift`: with `countNative`, every call's native value counts against the
    limit as `ceil(value / 10^nativeShift)` units of its token. On Arc, USDC is one balance through the native currency
    (18 decimals) and the ERC-20 at `0x3600…0000` (6 decimals); a limit on that ERC-20 with `nativeShift` 12 is one
    budget for both. `nativeShift` is at most 30, and 0 without `countNative`. The `Limit` tuple is now `(address token,
    uint256 amount, uint256 period, bool countApprovals, bool countNative, uint8 nativeShift)`.
  - TIP-20's `transferWithMemo` and `transferFromWithMemo` count like `transfer` and `transferFrom`.
  - A batch whose amounts no budget can hold now fails the budget instead of reverting the check.
  - New bytecode, so a new `SpendPolicy` address under the same `v1` label.
  - A configuration without limits is refused (`InvalidLimit(0)`): an empty unkeyed limit list used to allow every
    spend.

- Deployment records for Arbitrum One, OP Mainnet, Polygon, Avalanche C-Chain, Robinhood Chain, Arc and Tempo, and for
  Polygon Amoy, Avalanche Fuji, Robinhood testnet, Arc testnet and Tempo testnet: every contract. The new `SpendPolicy`
  is recorded on Base, Sepolia, Base Sepolia, Arbitrum Sepolia and OP Sepolia.

## 2.0.0-rc.2

### Patch Changes

- [#94](https://github.com/thenamespace/namera/pull/94) [`adae518`](https://github.com/thenamespace/namera/commit/adae5184c8373cc08c90ddded4c637abd8870c2f) Thanks [@envoy1084](https://github.com/envoy1084)! - Every contract source, `SmartSession` included, is now Apache-2.0; the AGPL-3.0 and LGPL-3.0 files are gone. Third-party
  MIT notices (OpenZeppelin, Solady) are in the contracts README. Bytecode and addresses are unchanged.
- `SpendPolicy` and `ValuePolicy` take an optional usage key, as `RateLimitPolicy` and `GasPolicy` do: every session of
  an account configured with the same key shares the spending, each checking it against its own limits, so a renewed,
  rotated or second agent doesn't get a fresh budget.

  - `SpendPolicy`: `initData` is `abi.encode(Limit[])` or `abi.encode(Limit[], bytes32 usageKey)` (a non-zero key and
    at least one limit), held to their exact lengths. `usageOfKey(usageKey, multiplexer, account, tag, period, time)`
    reads the shared spending of a token (`tag` is the token's address as a word).
  - `ValuePolicy`: `abi.encode(uint256 amount, uint256 period)` or `abi.encode(uint256 amount, uint256 period, bytes32
    usageKey)`; any other length is refused.
  - Both have new bytecode, so new addresses, deployed and recorded on Base, Sepolia, Base Sepolia, Arbitrum Sepolia and
    OP Sepolia: `SpendPolicy` `0x22f3bdaB649723bA20Ed5ecfFC758A64644Fa567`, `ValuePolicy`
    `0xeb186EFBE61F3258d823C20C0A45CB7Fd0e59a28`. Sessions made with the earlier addresses need re-creating.
    `RateLimitPolicy`, `GasPolicy` and the other contracts are unchanged and keep their addresses.

## 2.0.0-rc.1

### Patch Changes

- New contracts for 2.0.0-rc.1. `SmartSession`, `ECDSASessionValidator` and the seven packed policies changed bytecode, so
  their CREATE2 addresses (`addressV1`) are new; they are deployed and recorded at the same address on Base, Sepolia,
  Base Sepolia, Arbitrum Sepolia and OP Sepolia. Labels and versions stay `v1`.
  
  | Contract                | 2.0.0-rc.1 address                           |
  | ----------------------- | -------------------------------------------- |
  | `SmartSession`          | `0x32651a86C9da0C494f6DE9F0A681c5f083f999f4` |
  | `ECDSASessionValidator` | `0xd26719b4D7F8E6D9De598A70AE73e864C114ca72` |
  | `AllowPolicy`           | `0xd2d2fb17d1893f632cBE0a41c2478029F7Cb1a5c` |
  | `ArgPolicy`             | `0x5c12812bE8997f12572f6703Ddd9DE99823e6E6c` |
  | `ApprovalPolicy`        | `0xCD61C853bA1CC646BE4081b1C2BaA4e52361275E` |
  | `SpendPolicy`           | `0xCfdEA9DE48Bb0dF04558e96fCbBB04d4682f4CD5` |
  | `ValuePolicy`           | `0x51A4B5AC72126f99e184C66d0FBF61c0f15738CF` |
  | `RateLimitPolicy`       | `0x0d7D46FE986c05b19f541b3F1F633a2236aD261e` |
  | `GasPolicy`             | `0x58FA6Ddd566d0BE633d7e1e9Cc716e96ffa3AD7d` |
  
  `SessionHook`, `SignaturePolicy` and `WebAuthnValidator` are unchanged and keep their addresses. The 2.0.0-rc.0
  contracts stay deployed, but this package no longer lists them: sessions enabled on them keep working there until the
  account removes them (see `@namera-ai/sdk`'s notes for moving an account over).

- Cheaper sessions: Smart Sessions, the ECDSA session validator and the packed policies store and decode less. Measured on
  Kernel 3.3 (`contracts/snapshots/GasPaths.json`), per one-operation bundle:
  
  | Path                                      | 2.0.0-rc.0 | 2.0.0-rc.1 |
  | ----------------------------------------- | ---------- | ---------- |
  | ENABLE, 1 policy (transfer1)              | 833,630    | 594,854    |
  | ENABLE, 3 policies (transfer3)            | 1,161,869  | 794,835    |
  | ENABLE, 6 policies (swap6)                | 1,691,352  | 1,181,877  |
  | First operation (deploy + ENABLE)         | 1,465,110  | 1,100,542  |
  | USE, 1 policy                             | 210,725    | 195,079    |
  | USE, 3 policies                           | 257,734    | 235,764    |
  | USE, 6 policies                           | 368,971    | 340,834    |
  | `removeSession`, 3 policies (direct call) | 127,530    | 73,915     |
  
  - **ENABLE payloads are uncompressed**: `0x01 ‖ abi.encode(EnableSession, sessionKeySignature)`, no FastLZ.
  - **ECDSA session keys are packed**: `ECDSASessionValidator` reads `uint8 threshold ‖ signer (20 bytes) × n`, up to
    115 signers. The config is hashed into the permission id, so every ECDSA permission id changes.
  - **Policy configurations carry no length word** (`PackedPolicyBase`). New limits: `ArgPolicy` offsets below 2^216 − 1
    and at most 65,535 words per configuration, at most 32,767 `SpendPolicy` limits. A packed configuration that isn't
    whole words, or that the policy's `_wordCount` doesn't read back exactly, is refused with the new error
    `InvalidPackedConfig`, so a policy built on the base can't read an earlier, longer configuration's words.
  - `PolicyBase` is open for extension: `initializeWithMultiplexer` and `_config` are virtual, and `_pack` may write
    state (a configuration kept in a data contract, which must exist before an ENABLE-mode operation uses it).
  - The session record (validator, validity window, paymaster permit) and the policy lists take fewer slots.
  
  ABIs and events are otherwise unchanged.

- `RateLimitPolicy` and `GasPolicy` take an optional usage key. `initData` is exactly two words, `abi.encode(budget,
  period)` as before, or three, `abi.encode(budget, period, bytes32 usageKey)`: the limit then counts under `(usageKey,
  multiplexer)` for the account instead of under the session's configuration, so the account's sessions with the same
  key and period share one count or gas budget (a renewed agent keeps its day), each checked against its own budget. Any
  other length and the zero key are refused with `InvalidLimit(0)`.
  
  - New view `usageOfKey(usageKey, multiplexer, account, tag, period, time)`; `usage` reads a keyed session's shared
    counter.
  - Budgets of these two policies clamp at 2^207 − 1 (bit 207 marks a keyed configuration).
  - An operation counts when it is validated, so one whose execution fails still counts, under a key for every session
    sharing it. The largest budget under a key is the real limit for the sessions with smaller ones.
  - Gas: a keyed policy costs about 2,100 more per USE (its key's slot) and one more stored word to enable.

## 2.0.0-rc.0

### Minor Changes

- First release: the ABIs, CREATE2 addresses and deployment records of Namera's v2 contracts, deployed and verified
  (Sourcify and Etherscan) at the same address on Base, Sepolia, Base Sepolia, Arbitrum Sepolia and OP Sepolia. The
  contracts are unaudited: they have had internal security reviews only.
  
  - Each contract is a namespace with one export per version (`SmartSession.v1`: `abi`, `address`, and `deployments` by
    chain id). Each part is also its own export, `abiV1`, `errorsV1` (the ABI's error fragments), `addressV1` (a
    literal type) and `deploymentsV1`, so a bundle that imports `@namera-ai/contracts/SmartSession` keeps only what it
    uses. `Contract.Version`, `Contract.Deployment` and `Contract.Compiler` type them.
  - `External`: the addresses of the contracts Namera builds on, by version: EntryPoint 0.7, and Kernel 3.3's factory,
    ZeroDev's staked FactoryStaker, the implementation and the ECDSA validator.

- `SmartSession`, Namera's fork of Rhinestone and Biconomy's Smart Sessions (AGPL-3.0, see its `NOTICE.md`), with
  `ECDSASessionValidator` (k-of-n session signers) and `WebAuthnValidator`. Smart Sessions installs on Kernel 3.3
  (EntryPoint 0.7, deployed or through EIP-7702) only, and refuses any account whose `accountId()` isn't
  `kernel.advanced.v0.3.3` (`UnsupportedAccount`).
  
  - Sessions carry an owner-signed validity window (`validAfter`, `validUntil`). Session-key signatures bind the
    permission id (`keccak256(abi.encode(userOpHash, permissionId))`, and the same for ERC-1271 hashes), so a signed
    operation can't be moved to another session of the same key.
  - ERC-1271 session signatures (ERC-7739, over Kernel's wrapped hash) carry the signed struct's EIP-712 data, checked
    against the hash, for policies implementing `I1271TypedDataPolicy`.
  - Removing a session, every reconfiguration, and uninstalling or reinstalling the module spend unused enable
    signatures (`getNonce` is `epoch ‖ counter`). A session enabled in ENABLE mode emits `NonceIterated` and
    `SessionCreated`.
  - The fallback action (any call) never reaches the account, Smart Sessions, the EntryPoint or the account's installed
    validators and executors. It also refuses module lifecycle and hook functions (`onInstall`, `onUninstall`,
    `preCheck`, `postCheck`) on any target, and calldata ending in the account's or the EntryPoint's address.
  - Also refused: a policy or an action listed twice, calldata of 1 to 3 bytes or starting with the value selector, a
    policy answer that isn't exactly one word, an account asking about itself, and high-s ECDSA session signatures.
    Every set holds at most 127 entries (ERC-7562), and a validator config up to 2,304 bytes (16 passkeys or 69 ECDSA
    signers).
  - `WebAuthnValidator` is Namera's ERC-7579 validator for passkey owners on Kernel, and the stateless passkey verifier
    for session keys. An account holds up to 16 passkeys with a threshold (`addPasskey`, `removePasskey`,
    `setThreshold`). ERC-1271 signatures are bound to the account and chain (`replaySafeHash`), and a multichain mode
    lets one assertion approve user operations on several chains (`multichainChallenge`). P-256 is verified through
    the RIP-7212 / EIP-7951 precompile or in Solidity, as the signer chooses.

- The launch policies. They are immutable and admin-free, and one deployment serves every account:
  
  - `AllowPolicy`: a call allowed without conditions;
  - `ArgPolicy`: conditions on static argument words and the call's value;
  - `ApprovalPolicy`: allowed spenders and a cap per token for ERC-20 and Permit2 `approve`
    (`(address[] spenders, (address token, uint256 maxAmount)[] caps)`), refusing `increaseAllowance`, a zero token
    and a token capped twice;
  - `SpendPolicy`: ERC-20 budgets per token and period across every call, counting transfers and approvals (Permit2's
    included) and refusing any other function of a limited token;
  - `ValuePolicy`, `RateLimitPolicy` and `GasPolicy`: native-currency, operation-count and gas-cost budgets per period;
  - `SignaturePolicy`: which contracts may verify the session's signatures, with conditions on single fields of the
    signed typed data (a permit's spender and value).
  
  ERC-7562 bans `TIMESTAMP` during validation, so a limit charges the epoch-aligned period containing a time the agent
  appends to the calldata, and returns the period's bounds for the EntryPoint to enforce. Limit policies have a `usage`
  view of the latest period. Budgets are capped at 2^208 − 1, periods and stated times stay below 2^47, and a token
  can't have two limits for one period. The contracts README lists what the limits can't see.

- `SessionHook`: execution policies for sessions, which run around a session operation's calls and can check what it
  did. A session lists up to 8 execution policies (contracts implementing `IExecutionPolicy`) in `SessionHook`'s user
  operation policy data, so the owner's signature covers them. Kernel binds the hook to Smart Sessions' validation
  (install data `abi.encode(address smartSession)`, read back with `getSmartSession(account)`) and runs session
  operations through `executeUserOp`; a session operation names its session in a tag at the end of its calldata.
  
  The hook refuses a different reinstall, install or uninstall during a session operation, and session calls to the
  hook, the account, Smart Sessions, the EntryPoint or the session's execution policies, and it holds its lock through
  the policies' `postCheck`. `ExecutionPolicyBase` (Solidity source) is a starting point for writing execution
  policies.
