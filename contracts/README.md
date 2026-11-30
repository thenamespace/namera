# Namera contracts

Foundry project for Namera's on-chain contracts. Contracts are immutable and deployed with CREATE2
through the Arachnid deterministic deployer, so each one has the same address on every chain.

**One account: Kernel 3.3 on EntryPoint v0.7**, deployed or through EIP-7702. Smart Sessions and `SessionHook` refuse
to install on any other account (`src/smart-sessions/lib/SupportedAccount.sol`): they depend on Kernel 3.3's
validator-bound hook, its ERC-1271 hash wrapper and the modules it reports, and are tested against its deployed
bytecode only.

## Setup

Requires Foundry 1.9, plus Slither and Halmos for analysis.

```sh
pnpm install          # also runs `forge soldeer install`
cp .env.example .env  # deployer keystore name, Etherscan key, optional RPC overrides
```

## Commands

| Command                  | What it does                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| `pnpm build`             | `forge build`                                                         |
| `pnpm test`              | `forge test` (`FOUNDRY_PROFILE=ci` or `deep`), then `snapshot:check`  |
| `pnpm lint`              | `forge fmt --check` and `forge lint`                                  |
| `pnpm analyze`           | Slither                                                               |
| `pnpm symbolic`          | Halmos proofs (`check_*` in `*Symbolic*` contracts)                   |
| `pnpm coverage`          | Coverage of `src/` (summary and `lcov.info`)                          |
| `pnpm coverage:html`     | Coverage report in `coverage/` (needs `lcov`)                         |
| `pnpm mutation`          | Forge mutation testing over `src/` (slow; `mutation-report.json`)     |
| `pnpm snapshot`          | Rewrite the gas snapshot (`.gas-snapshot`, `snapshots/GasPaths.json`) |
| `pnpm snapshot:check`    | Fail when a gas path's test moves more than 1% from `.gas-snapshot`   |
| `pnpm fixtures:accounts` | Refresh deployed account bytecode in `test/fixtures/accounts/<chain>` |

Deployment runs from the repository root through `node scripts/bin.ts contracts` (the repository's Effect CLI in `scripts/`):

| Command (repository root) | What it does                                                          |
| ------------------------- | --------------------------------------------------------------------- |
| `pnpm contracts:status`   | Pre-flight and deployment state per chain (read-only)                 |
| `pnpm contracts:deploy`   | Deploy missing contracts and record their provenance (no verify)      |
| `pnpm contracts:record`   | Rewrite `deployments/<chainId>.json` from the chain and the broadcast |
| `pnpm contracts:verify`   | Verify recorded contracts on Sourcify and Etherscan                   |
| `pnpm contracts:generate` | Generate `@namera-ai/contracts` from the build and the records        |

The chain commands take `--chain <slug>` (repeatable), `--network mainnet|testnet` or `--all`, and
`--rpc-url <url>` to override the endpoint of a single chain. Status defaults to every chain.
Configuration comes from the environment, then `contracts/.env`.

`pnpm contracts:verify` (run after `deploy`, which doesn't verify) reads each recorded contract's status from
each verifier's API first (Sourcify's v2 contract endpoint, Etherscan V2's `getsourcecode`) and skips
what is already verified. The rest are submitted one at a time with `forge verify-contract --watch`,
waiting at most 3.5 minutes each; a submission that is accepted but still processing, or that times
out, counts as pending and the run moves on. Pending contracts are looked up again every 30 seconds,
up to six times. Each chain ends with a table (contract × verifier: `verified`, `pending`, `failed`,
or `skipped` when `ETHERSCAN_API_KEY` is not set); the command fails when anything is still pending or
failed and prints `pnpm contracts:verify --chain <slug>` to rerun, which retries only what is left.

## Layout

```
src/smart-sessions/     Namera's fork of Smart Sessions (LGPL/AGPL, see its NOTICE.md)
src/validators/         ECDSASessionValidator, WebAuthnValidator
src/hooks/              SessionHook, IExecutionPolicy and ExecutionPolicyBase (execution policies)
src/policies/           Namera's policies (Apache-2.0), one per `Policy.*` builder, and their libraries in lib/
script/                 Deploy.s.sol, Status.s.sol, fixture fetcher
script/config/          contracts.json: every managed contract with its versioned label (salt), read by Contracts.sol
chains/                 chains.json: supported chains, RPCs and verifiers
deployments/            <chainId>.json provenance records written by `pnpm contracts:record` (committed)
test/utils/             shared setup: EntryPoint and account fixtures, session builder, test base, mocks
test/unit/              library and validator tests, with fuzzing
test/integration/       SmartSession behaviour through a mock ERC-7579 account and the EntryPoint
test/accounts/          the session flows on real Kernel 3.3 bytecode, with and without SessionHook
test/invariant/         stateful fuzzing (handlers in invariant/handlers)
test/symbolic/          Halmos proofs
test/gas/               gas of every end-user path on Kernel 3.3, isolated (`pnpm snapshot`)
test/unit/policies/, test/integration/policies/   policy tests, directly and through SmartSession and the EntryPoint
test/fixtures/          deployed bytecode of the account contracts, `accounts/<chainId>/<name>@<address>.hex`
```

## Tests

All tests run locally without an RPC. EntryPoint v0.7 is compiled from eth-infinitism/account-abstraction
v0.7.0 (test-only dependency, with OpenZeppelin 5.6.1) and deployed at its canonical address. The real
account contracts (Kernel 3.3's factory, implementation, staker and ECDSA validator) are loaded from
deployed bytecode in `test/fixtures/accounts/<chainId>/` at their canonical addresses, so account tests
exercise exactly what is deployed on chain. There is one folder per chain, fetched with `eth_getCode`: Base Sepolia
(84532) and Base (8453). Only Kernel 3.3's implementation differs between them, because it caches its chain's EIP-712
domain separator and chain id at deployment. Account tests and the gas snapshot run Base Sepolia's
(`RealAccountTestBase.fixtureChain()`), `KernelOnBaseTest` runs the hooked flows on Base's at chain id 8453, and the
devnet installs Base Sepolia's (`scripts/devnet/bytecode.ts`). `test/accounts/RealAccountTestBase.sol` holds the session flows and
`SessionHookFlows.sol` the execution-policy flows; `Kernel.t.sol` runs both.

**Gas.** `test/gas/GasPaths.t.sol` measures every end-user path (ENABLE and USE for each session shape, the first
operation, ERC-1271, the owner's calls) on Kernel 3.3 with SessionHook bound, each top-level call its own transaction
(`--isolate`). `pnpm snapshot` writes each path's validation, execution, bundle and charged gas to
`snapshots/GasPaths.json` (review its diff) and each test's total to `.gas-snapshot`, which `pnpm snapshot:check`
(part of `pnpm test`) holds within 1%. A plain `forge test` runs the paths without writing either file. Rewrite both
after any change that moves gas, and say why in the commit.

## Policies

`src/policies/` holds the launch policies that back the SDK's `Policy.*` builders. Every one is immutable and
admin-free, and serves every account and session from one deployment:

| Contract          | Kind            | Enforces                                                                                                      |
| ----------------- | --------------- | ------------------------------------------------------------------------------------------------------------- |
| `AllowPolicy`     | action, user op | nothing: the policy for a call allowed without conditions (Smart Sessions needs one per action)               |
| `ArgPolicy`       | action          | conditions on static argument words and the value: `Eq`, `Neq`, `Lt`, `Lte`, `Gt`, `Gte`, `Between`, `OneOf`  |
| `ApprovalPolicy`  | action          | allowed spenders and a cap per token for ERC-20 `approve` and Permit2 `approve` (`increaseAllowance` refused) |
| `SpendPolicy`     | user op         | ERC-20 budgets per token and period across every call (transfers and approvals)                               |
| `ValuePolicy`     | user op         | a native-currency budget per period                                                                           |
| `RateLimitPolicy` | user op         | operations per period, per session or shared under a usage key                                                |
| `GasPolicy`       | user op         | worst-case gas cost per period, per session or shared under a usage key                                       |
| `SignaturePolicy` | ERC-1271        | which contracts may verify the session's signatures, and conditions on the signed typed data's fields         |

**Periods without TIMESTAMP.** ERC-7562 bans `TIMESTAMP` during validation. The agent appends the time it sends at
as one 32-byte word after the ABI encoding of the account's `execute` calldata (accounts and Smart Sessions ignore it;
the session signature covers it). A limit charges the period containing that time and returns the period's bounds as
validation data, so the EntryPoint only accepts the operation within that period. Periods are epoch-aligned (a day is
a UTC day); a period of 0 is the lifetime and needs no time. Counters are keyed by schedule, never by budget, so
re-enabling a session never resets them. Changing a budget's period (daily to weekly) starts a new counter, so the
session gets a full budget in the new schedule. A counter keeps only its latest period (`usage` reads 0 for an earlier one),
so a new period rewrites its slot instead of filling a fresh one; budgets are capped at 2^208 − 1 and periods at
ERC-4337's 48-bit time.

**Usage keys.** `RateLimitPolicy` and `GasPolicy` take an optional third word, `abi.encode(budget, period, bytes32
usageKey)` (`lib/KeyedLimitPolicy.sol`). With one, a session counts under `(usageKey, Smart Sessions)` for its account
instead of under its own configuration, so a renewed agent (a new session and key, the same usage key) keeps the
period's count and gas. Every session of the account with the same key and period draws on one counter, each checking
it against its own budget. Only the owner configures a session's policies (the ENABLE signature or the owner's call
covers them), so a session can't join a key; counters stay keyed by the account (the innermost mapping key, so
ERC-7562 associates them) and by the multiplexer, so a key never reaches another account or another caller of the
policy. `usage` reads the shared counter of a keyed configuration and `usageOfKey` reads it by key, before any session
under it is enabled. A keyed configuration is two words (bit 207 of the budget word marks it), so its USE reads one
slot more; its `initData` is exactly three words and the zero key is refused. Sharing has three consequences. Each
session checks the shared counter against its own budget, so the largest budget under a key is the real limit and a
session with a smaller one is refused once the counter passes it. A counter keeps only its latest period, so once one
session charges the next period, another session's operation stated in the earlier one fails validation: its agent
restates the time and resends. And a failed execution keeps its charge (below), so one agent's reverting operations
use up the budget of every session under its key. The charge stays in validation on purpose: a failed operation is
still included and paid for, so counting it is what bounds what failed operations cost (gas above all). ERC-7562
doesn't forbid charging in execution instead, but that would need `SessionHook` on every session and a write in
execution (~5–20k gas per policy), and an over-budget operation would only fail after it was included and paid.

**Storage.** Every slot is `keccak256(account ‖ x) + n` (`lib/PolicyStorage.sol`), ERC-7562 associated storage;
configurations are stored as words, so no dynamic storage arrays are needed. Each policy takes its ABI configuration
and stores a packed form (`_pack`), which its checks read back with fewer storage reads. Every policy but
`SignaturePolicy` builds on `lib/PackedPolicyBase.sol`: no length word, since word 0 carries a set bit (bit 255) and,
for a configuration that varies in length, its word count, so a check reads one slot less and an ENABLE writes one
less. A shorter re-initialisation leaves the earlier words past its end, which no check reads. On Kernel with
`SessionHook`, every session operation is `executeUserOp(execute(…))`: the policies read the wrapped `execute`, and
the time before `SessionHook`'s tag. `@namera-ai/devnet`'s ERC-7562 test traces a real session operation's validation
and checks both rules on these contracts.

**Writing a policy.** Build on `PackedPolicyBase` (whole words, bit 255 of word 0 left clear, `_wordCount` reading
the length back) or `PolicyBase` (any bytes, after a length word). Both hooks are overridable: `_pack` may read and
write state, and `initializeWithMultiplexer` and `_config` are virtual, so a policy can keep a large configuration in
an SSTORE2 data contract and store only its pointer (`test/utils/PointerPolicy.sol`; sessions with the same
configuration share the data contract, `@namera-ai/devnet`'s ERC-7562 test traces its validation, and the gas
snapshot's `*_integrator_sstore2_*` paths measure a first ENABLE against a renewal's). ERC-7562 forbids
CREATE2 during validation except for the sender, so the data contract must exist before an ENABLE-mode user operation
configures the policy (an owner call, or a session enabled directly, writes it first); reading its code (EXTCODECOPY)
is then allowed.

**Limits.**

| Limit                                                               | Value                                                         |
| ------------------------------------------------------------------- | ------------------------------------------------------------- |
| Values per set (sessions, actions, each policy list)                | 127 (ERC-7562 associates 128 slots past an account-keyed one) |
| Session validator config                                            | 2,304 bytes: 115 ECDSA signers (1 + 20 × n) or 16 passkeys    |
| `ArgPolicy` offset                                                  | below 2^216 − 1 (the largest stands for the call's value)     |
| `ArgPolicy` configuration                                           | 65,535 words (a word per rule and per reference)              |
| `ArgPolicy` references per rule                                     | 65,535                                                        |
| `SpendPolicy` limits                                                | 32,767                                                        |
| Budgets / periods                                                   | 2^208 − 1 (2^207 − 1 for rate and gas) / 2^47 − 1 seconds     |
| ENABLE-mode user operation (ERC-7562 LIM-010, the SDK refuses more) | 8,192 bytes, uncompressed                                     |

**What the limits can't see.** `SpendPolicy` counts the amount of `transfer`, `transferFrom` and approvals (Permit2's
`approve` of the token included), and refuses any other function of a limited token: it can't tell what
`transferAndCall`, `push` or a share transfer moves. It doesn't see tokens a contract pulls with an allowance given
before the session, nor what a token paymaster takes in `postOp`; an execution policy measuring balances covers those.
`ValuePolicy` counts call values, not gas: the agent sets the fees, which the account pays without a paymaster, so
every session needs a `GasPolicy` (the SDK refuses one without). `SignaturePolicy` checks each signature on its own
(ERC-1271 is a view), so its caps don't add up across signatures. `ArgPolicy` compares whole words, so the SDK adds a
range rule to a lower bound on a narrow integer, against contracts that ignore the bits above the type. Budgets
reset at fixed, epoch-aligned periods, so a session can spend a full budget at the end of one period and again at the
start of the next; an approval is charged in the period that grants it, so approvals staged over several periods can
be pulled in one. Changing a budget's period starts a new counter. A failed execution keeps its charge: budgets are
charged during validation (under a usage key, for every session sharing it). Budgets cap at 2^208 − 1, so a
`SpendPolicy` limit that counts approvals refuses an unlimited approval (`type(uint256).max`): it fails closed;
approve a finite amount. `GasPolicy` counts `maxFeePerGas` × the gas limits, so an operation with `maxFeePerGas = 0`
(a bundler that charges the account nothing, such as UltraRelay or Alchemy's BSO) counts nothing; the account pays
nothing for it either, and `RateLimitPolicy` still counts it. Signed approvals (ERC-2612 `permit`, Permit2 permits, EIP-3009) aren't calls, so
`SpendPolicy` doesn't count them, including a permit to a router the session then calls. A `SignaturePolicy` rule
with verifiers but no typed-data types accepts any struct those verifiers check (USDC checks ERC-2612 permits and
EIP-3009 transfers alike); the SDK always sets the types; `SignaturePolicy` caps each
ERC-2612 permit's top-level fields, but not a Permit2 amount, which sits in a nested struct the policy sees as a hash.
`ApprovalPolicy` doesn't limit a Permit2 approval's expiration, so the spender keeps the allowance after the session
ends. A limit covers one token address: a token that moves the same balance through a second address (a legacy proxy
pair, or a native coin with an ERC-20 interface such as USDC on Arc) is counted only at the listed one, and on such a
chain native value and the ERC-20 are separate budgets. Calls to account functions other than `execute` count no
value or tokens. Execution policies measuring balances don't see the gas fee, which leaves during validation.

**The fallback action** (`Policy.anyCall`) never reaches the account's infrastructure: the account itself, Smart
Sessions, the EntryPoint, and installed validators and executors. It also refuses any module lifecycle or hook
function (`onInstall`, `onUninstall`, `preCheck`, `postCheck`) on any target, which stops it reinstalling the modules
Kernel doesn't report as installed (hooks, permission signers and policies), and calldata ending in the account's or
the EntryPoint's address, which ERC-2771 contracts (the account's fallback handlers) read as the account or the
EntryPoint calling. A call whose last argument is the account (a vault's `receiver`) therefore needs an explicit
action. Other functions of modules Kernel doesn't report (a hook's setters, a ZeroDev permission policy's check) stay
reachable: don't give `anyCall` to an account with such modules installed.

**Signatures.** A session key's ERC-1271 signature carries the signed struct's EIP-712 `encodeData`, and Smart Sessions
checks that it hashes to the signed struct before passing it to policies that implement `I1271TypedDataPolicy`.
`SignaturePolicy` uses it to put conditions on single fields: a session may sign USDC permits for one spender up to a
cap, and nothing else. A field rule compares field `index` as an unsigned word (`ArgPolicy`'s conditions); a dynamic or
nested field's word is its hash. `policyData`, which Smart Sessions passes unchecked, is room for later policies that
verify nested fields themselves.

## Execution policies

Validation policies run during `validateUserOp`, where ERC-7562 forbids oracles, balances and the clock, and before the
calls happen. **Execution policies** run around the calls instead, so they can check what an operation actually did.
Namera ships the infrastructure; applications write the policies.

- **`SessionHook`** is both:
  - a session's **user operation policy**: its init data, `abi.encode(ExecutionPolicyData[])` (at most 8), lists the
    session's execution policies, so the owner's session signature covers them;
  - the **hook Kernel binds to Smart Sessions' validation**: Kernel runs every Smart Sessions operation through
    `executeUserOp` and calls the hook around it. Its install data is `abi.encode(address smartSession)`.
- **The tag.** A session operation names its session at the end of its calldata, `… ‖ time ‖ permissionId ‖
  keccak256("namera.session-hook.tag")`. During validation, `SessionHook` requires its session's own tag, a plain
  `execute` (wrapped in `executeUserOp` on Kernel), no call to the hook, the account or the session's execution
  policies, and the hook to still be installed (read from the account). Smart Sessions rejects a tag naming another
  session. During execution the hook reads the tag and runs that session's policies. Calldata, not state, carries the
  session across, so identical operations in one bundle each run them. Untagged operations (the owner's, sessions
  without execution policies) pass through.
- **Guarding the hook.** Once installed, the hook can't be reinstalled for another Smart Sessions module without an
  uninstall, and it refuses `onInstall` and `onUninstall` while a session operation runs (between `preCheck` and
  `postCheck`). It holds that lock around every Smart Sessions operation, tagged or not, since Kernel doesn't report a
  validator's hook as installed; Smart Sessions' fallback refuses the hook's functions by selector.
- **Limits.** The owner should remove sessions with execution policies before uninstalling the hook: an operation
  validated earlier in the same bundle would execute after the uninstall without them. An account that skipped
  `postCheck` after a failed execution would keep the lock for the rest of the transaction; Kernel reverts the whole
  execution instead (sessions only use the default exec type).

### Writing an execution policy

Inherit `src/hooks/ExecutionPolicyBase.sol` (Apache-2.0) and implement:

- `_configure(id, multiplexer, account, initData)`: stores the session's configuration. It runs during validation in
  enable mode, so it follows ERC-7562: storage keyed by the account, no banned opcodes.
- `_preCheck(id, multiplexer, account, execData)`: before the calls. It returns a context, such as balances, which the
  hook hands back unchanged. `execData` is the `execute` calldata, tail included.
- `_postCheck(id, multiplexer, account, context)`: after the calls. Revert to reject the operation.

Rules that keep a policy safe when the agent writes the whole batch:

- **Value with an oracle.** Never use a pool's spot price or a vault's share price, which the same batch can move
  first.
- **Measure outcomes.** Compare balances before and after; don't trust decoded calldata. Balance deltas don't see
  approvals or signatures, so keep `ApprovalPolicy` and the target allowlist on the session too.
- **Never catch, and keep gas bounded.** Any revert, out of gas included, rejects the operation. The hook never
  catches one.
- **Failures cost gas.** A failed execution is included and paid for, unlike a validation failure. Pair execution
  policies with `RateLimitPolicy` and `GasPolicy`, and simulate before sending.
- **Keep state per session.** Key it by `id → multiplexer → account`, as validation policies key on Smart Sessions.

Revert reasons: on Kernel a policy's revert reaches the receipt as `ExecutionPolicyViolation(permissionId, policy,
reason)`, but an inner call's revert is lost (`ExecutionReverted()`). Simulate to explain failures.

## Deterministic deployment

- The address of a contract is `CREATE2(factory, keccak256(label), keccak256(initcode))`. Compiler
  settings in `foundry.toml` are part of the initcode, so they live only in `[profile.default]` and
  must not change after the first deployment. Metadata hashes are disabled for reproducible bytecode.
- **Alpha:** labels stay `namera.<name>.v1` while the contracts change. Changed code deploys to a new
  address under the same label, and its record replaces the old one on each chain it is redeployed to;
  `contracts generate` lists a chain only once it holds the current build. From the first stable
  release, a new contract version gets a new label (`namera.<name>.v<n>`) and therefore a new address,
  and a label is never reused for changed code.
- `Deploy.s.sol` runs a pre-flight first (factory present, EntryPoint v0.7 present, Cancun opcodes
  checked on the real node via `eth_call`) and skips contracts that are already deployed, so re-running
  is safe.

Managed contracts (`script/config/contracts.json`, the single list Solidity and the tooling read):

| Label                               | Contract                                                                                                                                           |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `namera.smart-session.v1`           | `SmartSession` (ERC-7579 validator)                                                                                                                |
| `namera.ecdsa-session-validator.v1` | `ECDSASessionValidator` (k-of-n session signers)                                                                                                   |
| `namera.webauthn-validator.v1`      | `WebAuthnValidator` (passkey owners and session keys)                                                                                              |
| `namera.session-hook.v1`            | `SessionHook` (execution policies)                                                                                                                 |
| `namera.*-policy.v1`                | the eight policies (`AllowPolicy`, `ArgPolicy`, `ApprovalPolicy`, `SpendPolicy`, `ValuePolicy`, `RateLimitPolicy`, `GasPolicy`, `SignaturePolicy`) |

`pnpm contracts:status` prints each contract's address. To simulate a deploy without sending transactions:
`forge script script/Deploy.s.sol --rpc-url <url>`.

## Deployment records

`pnpm contracts:deploy` broadcasts `Deploy.s.sol`, then writes `deployments/<chainId>.json`
with one record per contract:

| Field                                 | Source                                                                |
| ------------------------------------- | --------------------------------------------------------------------- |
| `address`, `factory`, `salt`          | CREATE2 inputs; the address is recomputed from the current build      |
| `initcodeHash`                        | `keccak256` of the artifact's initcode, checked against the broadcast |
| `runtimeCodeHash`                     | `keccak256` of the code read from the chain                           |
| `transaction` (hash, block, deployer) | The broadcast run, confirmed against the node's receipt               |
| `source` (commit, compiler settings)  | `git rev-parse HEAD` and the artifact's compiler metadata             |

Deploying refuses to run while `src/`, `script/` or the Foundry config have uncommitted changes, so
the recorded commit is the source that was built. Committed records are kept as long as the chain
still matches them; a record whose code is gone or changed fails the command. During the alpha, a
record at another address (an earlier build under the same label) is replaced once the current build
is deployed there.
`transaction` is absent when the code was already on chain before this pipeline ran there (anyone
can deploy the same initcode through the factory).

Keep every deployed label in `contracts.json`: removing one drops it from the generated package.

### Adding a chain

1. Add it to `chains/chains.json` (id, slug, RPC env name, public RPC, verifiers).
2. `pnpm contracts:status --chain <slug>` must report `ready true`.
3. `pnpm contracts:deploy --chain <slug>` deploys every contract and records it; then
   `pnpm contracts:verify --chain <slug>` verifies it.
4. `pnpm contracts:generate`, add a changeset for `@namera-ai/contracts`, and commit the new
   `deployments/<chainId>.json` with the generated sources.

The deployer can be any funded keystore (`cast wallet import`); it does not affect addresses.
