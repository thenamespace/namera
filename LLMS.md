# Namera SDK documentation

`@namera-ai/sdk` gives an AI agent a session key for a Kernel smart account. The owner signs a **grant** once: a
session key, a time window and **policies** (allowed calls, spend limits, rate limits, a gas cap). The agent then sends
ERC-4337 operations from the owner's account, and the contracts on chain refuse anything the policies don't allow.

When working in a project that depends on `@namera-ai/sdk`, use the guides and source in the installed package. They
match the installed version. The links below are relative to this file. Search the package's `src/` folder for an
implementation, or look up an import in the [API reference](./ai-docs/reference/README.md).

## Rules

Follow these in any code that uses Namera. Each comes from the [security checklist](./ai-docs/guides/sdk/security-checklist.md).

- **The owner's key never reaches the agent.** The owner signs the grant where the owner's key lives. The agent gets
  the grant token and its own session key, nothing else.
- **Allow only the calls the agent needs.** A session denies everything by default. Use the narrowest policy
  (`Policy.erc20Transfer` with a `to` list and an `amount` cap before `Policy.function`, before `Policy.call`), and put
  a condition on every address and amount argument. Never use `Policy.anyCall` in production.
- **Limit what the calls can spend.** Add `Policy.spend` for each token the agent can move, `Policy.value` when it can
  send ETH, and `Policy.rateLimit`. Every session needs `Policy.gas`.
- **Make it expire.** Set `validUntil` with `Session.expiresIn` to the shortest window that works. Renew instead of
  starting long.
- **Validate before signing.** Run `Session.validate(session, { account })` and treat every warning as a question to
  answer. Show the owner `Session.describe(session)` before they sign.
- **Keep keys out of code and logs.** Read keys and passwords from the environment or a key store (`Keystore`), never
  from source, and never print them.
- **Handle typed errors.** Check for `PolicyViolationError` and the other `*Error` modules by tag instead of catching
  everything. See [handle errors](./ai-docs/guides/sdk/handle-errors.md).
- **Start on a testnet.** Build and rehearse on Base Sepolia, including revocation, before an agent touches real funds.
- **Pin the version.** Pin `@namera-ai/sdk` to an exact version and read its changelog before upgrading.

## Two roles

Most tasks belong to one side. Find out which before writing code.

- **The owner's app** builds the account, defines the session, signs the grant and later renews or revokes it. Start
  with [create a grant](./ai-docs/guides/sdk/create-a-grant.md).
- **The agent** parses the grant and sends operations with its session key. Start with
  [act as the agent](./ai-docs/guides/sdk/act-as-the-agent.md).

## Guides

- **[Getting started](./ai-docs/src/01_getting-started/LLMS.md)** Installing the SDK, the quickstart on Base Sepolia, and how Namera works from the owner's signature to enforcement on chain.
- **[Concepts](./ai-docs/src/02_concepts/LLMS.md)** Smart accounts, session keys, sessions and policies, grants and their lifecycle, multichain grants and the error model.
- **[Accounts](./ai-docs/src/03_accounts/LLMS.md)** Creating a Kernel smart account, upgrading an EOA with EIP-7702, passkey owners, managing owners and installing Smart Sessions.
- **[Session keys](./ai-docs/src/04_session-keys/LLMS.md)** Creating the agent's session key, storing it safely, passkey session keys and multisig session keys.
- **[Sessions and policies](./ai-docs/src/05_sessions-and-policies/LLMS.md)** Defining a session and choosing its policies: spend limits, allowed calls, argument conditions, rate limits, gas caps, signing and approvals.
- **[Grants](./ai-docs/src/06_grants/LLMS.md)** Signing a grant, handing it to an agent, acting as the agent, checking calls, tracking, renewing and revoking grants.
- **[Infrastructure](./ai-docs/src/07_infrastructure/LLMS.md)** Choosing a bundler, sponsoring gas with a paymaster and checking that a bundler and paymaster work with Namera.
- **[Integrations](./ai-docs/src/08_integrations/LLMS.md)** Using Namera with viem actions, as an EIP-1193 provider, with wagmi, through the Effect API, and with OpenTelemetry.
- **[Production](./ai-docs/src/09_production/LLMS.md)** Handling errors, testing against a local devnet, the security checklist and the supported chains.
- **[Policy catalog](./ai-docs/src/10_policies/LLMS.md)** Every policy: what it allows or limits, its builder, its options and the contract that enforces it.

## API reference

Look up any public import in the [API reference](./ai-docs/reference/README.md), or read the source under `src/`: every module is one file with its TSDoc.
