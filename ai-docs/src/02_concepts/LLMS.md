# Concepts

Read these before designing an integration. A **session** is what the agent may do. A **grant** is that session bound
to one account by the owner's signature. The first operation that uses a grant enables its session on chain; until
then the grant is only a signed message.

## Guides

- [Smart accounts](../../guides/sdk/smart-accounts.md) The smart account Namera supports: Kernel 3.3 on ERC-4337 EntryPoint 0.7 with ERC-7579 modules, deployed by factory or EIP-7702, and why only Kernel.
- [Session keys](../../guides/sdk/session-keys.md) What a Namera session key is: the AI agent's own ECDSA, passkey or threshold key, accepted only within a session, and the Keystore options for its private key.
- [Sessions and policies](../../guides/sdk/sessions-and-policies.md) How Namera sessions work: a session key, a time window and policies that are deny by default, the kinds of call, limit and signing policy, and how they combine.
- [Grants](../../guides/sdk/grants.md) What a Namera grant is: a session bound to a smart account by the owner's EIP-712 signature, how it serializes as JSON or an nmr1_ token, and what it can't do.
- [The grant lifecycle](../../guides/sdk/grant-lifecycle.md) Every stage of a Namera grant, from created and enabled to expired or revoked, the states Grant.getStatus reports, and what each step costs in gas.
- [Multichain grants](../../guides/sdk/multichain-grants.md) How one Namera grant covers the same smart account on several chains: one owner signature per chain, enabled per chain, separate limits, revoked everywhere.
- [Errors](../../guides/sdk/errors.md) How Namera SDK errors work: one error class per family, such as GrantError or PolicyViolationError, with a tagged reason you match in the Promise or Effect API.
