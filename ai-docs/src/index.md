# Namera SDK documentation

`@namera-ai/sdk` gives an AI agent a session key for a Kernel smart account. The owner signs a **grant** once: a
session key, a time window and **policies** (allowed calls, spend limits, rate limits, a gas cap). The agent then sends
ERC-4337 operations from the owner's account, and the contracts on chain refuse anything the policies don't allow.

When working in a project that depends on `@namera-ai/sdk`, use the guides and source in the installed package. They
match the installed version. The links below are relative to this file. Search the package's `src/` folder for an
implementation, or look up an import in the [API reference](../reference/README.md).

## Rules

Follow these in any code that uses Namera. Each comes from the [security checklist](../guides/sdk/security-checklist.md).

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
  everything. See [handle errors](../guides/sdk/handle-errors.md).
- **Start on a testnet.** Build and rehearse on Base Sepolia, including revocation, before an agent touches real funds.
- **Pin the version.** Pin `@namera-ai/sdk` to an exact version and read its changelog before upgrading.

## Two roles

Most tasks belong to one side. Find out which before writing code.

- **The owner's app** builds the account, defines the session, signs the grant and later renews or revokes it. Start
  with [create a grant](../guides/sdk/create-a-grant.md).
- **The agent** parses the grant and sends operations with its session key. Start with
  [act as the agent](../guides/sdk/act-as-the-agent.md).
