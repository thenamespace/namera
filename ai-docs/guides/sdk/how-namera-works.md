# How Namera works

How Namera works end to end: the owner signs a grant, an AI agent sends ERC-4337 operations with a session key, and Smart Sessions enforces it on chain.

Namera lets an **agent** act from an owner's smart account with a **session key**, and the account itself checks
every **operation** against the limits the owner signed. The SDK builds and signs; the contracts on chain decide.

```mermaid
sequenceDiagram
  participant O as Owner
  participant A as Agent
  participant B as Bundler and EntryPoint 0.7
  participant K as Account (Kernel 3.3)
  O->>O: Account with Smart Sessions installed
  O->>O: Session: key, window, policies
  O->>A: Grant: the owner signs, nothing is sent
  A->>A: Parse the grant, build the operation, pre-check policies
  A->>B: Operation signed by the session key
  B->>K: validateUserOp
  Note over K: First use: enable the session from the grant
  Note over K: Every use: check signature, calls, limits, window
  B->>K: Execute the calls
  O->>K: Revoke: one owner operation removes the session
```

## The owner and the account

The **account** is a Kernel 3.3 smart account on EntryPoint 0.7. Its **owner** is a key or one or more passkeys,
and only the owner can install modules, sign grants, update sessions and revoke them. See
[Smart accounts](./smart-accounts.md).

`KernelAccount.from` computes the account's address offline. The account is deployed by its first operation, which
can be the agent's.

## The Smart Sessions module

Smart Sessions is the ERC-7579 validator module that checks session keys. `KernelAccount.from` installs it, with
SessionHook for execution policies, in the operation that deploys the account. An account created elsewhere installs
it with one owner operation, `SmartAccount.installSessions`. See
[Install Smart Sessions](./install-smart-sessions.md).

Namera deploys its own Smart Sessions contract, policy contracts and session validators, at the same addresses on
every supported chain. See [Architecture](https://namera.ai/docs/contracts/architecture).

## The session key and the session

The agent generates its own **session key** and sends the owner only its public part: an address, or a passkey's
public key. The private key never leaves the agent. See [Session keys](./session-keys.md).

The owner builds a **session** around it: the session key, a time window and a list of **policies**. Each policy is
one rule, such as "transfers of USDC to this address only" or "at most 100 USDC a day". The session is deny by
default. See [Sessions and policies](./sessions-and-policies.md).

`Session.from` does no I/O. It checks the session's shape, and the SDK compiles it to Smart Sessions' session
struct: one action per allowed call, each with its policy contracts, plus limits for the whole operation.

## The grant signature

A **grant** binds the session to the account. `Grant.create` reads the chain's enable nonce and has the owner sign
EIP-712 typed data that covers the account, the compiled session, the window, the Smart Sessions address and that
nonce. Nothing is sent on chain, and nothing costs gas. See [Grants](./grants.md).

The grant is plain data. The owner hands it to the agent as an `nmr1_` token or as JSON. It never holds a private
key, so a grant alone can't act: it needs the session key too.

## The agent and the bundler

The agent parses the grant and calls `Grant.toAccount` with its session key. The result is a viem smart account at
the owner's address that signs with the session key. The agent sends **operations** (ERC-4337 user operations)
through a **bundler**, with viem's own bundler client. See [Act as the agent](./act-as-the-agent.md).

Before the session key signs, the SDK checks each operation against the session's policies, with the limits' usage
read from the chain. A violation rejects with `PolicyViolationError`, so the agent doesn't pay for an operation that
would fail. The check is a convenience, not the guarantee.

Without a **paymaster**, the account pays the operation's gas in the chain's native currency. A session allows a
paymaster only when it was made with `sponsored: true`. See
[Sponsor gas with a paymaster](./sponsor-gas-with-a-paymaster.md).

## Enable on first use

The agent's first operation on a chain **enables** the session there. The operation carries the whole session and
the owner's signature. Smart Sessions verifies the signature through the account (ERC-1271), stores the session,
spends the enable nonce, and then validates the operation itself. If the account isn't deployed yet, the same
operation deploys it.

After that, the agent's operations carry only the session's **permission id**, a hash of the session validator, the
session key's config and a salt. A session too large to enable inside an operation (over 8,192 bytes) is enabled by
the owner first, with `Grant.install`. See [The grant lifecycle](./grant-lifecycle.md).

## Enforcement on chain

The EntryPoint asks the account to validate each operation, and the account hands session operations to Smart
Sessions. Smart Sessions refuses the operation unless every check passes:

- **The signature.** The session validator checks that the session key signed the operation hash bound to the
  permission id, so a signature can't be moved to another session.
- **The calls.** Each call must match an action of the session, and each of that action's policies must pass, such
  as conditions on its arguments.
- **The limits.** User operation policies count spending, native value, operations and gas per period.
- **The window.** The session's `validAfter` and `validUntil` go to the EntryPoint as validation data, so it accepts
  the operation only inside the window.

A refused operation is never executed. Execution policies run later, through SessionHook around the calls, so they
can check what the operation did, such as balances after it. When one rejects, the calls revert, but the operation
is still included and its gas paid. See [Architecture](https://namera.ai/docs/contracts/architecture).

## Execution

Once validation passes, the EntryPoint calls the account, which executes the operation's calls. The calls run as
the account, so tokens move from the account's balance.

## Revoke

The owner **revokes** a grant with one owner operation: `Grant.revoke` calls Smart Sessions' `removeSession`. It
removes an enabled session and spends the grant's enable nonce, so an unused grant can't be enabled either. Revoking
stops new operations. It can't undo an operation that is already confirmed. See
[Revoke a grant](./revoke-a-grant.md).

> **An unused grant stays usable until it expires**
>
>   **A leaked grant and session key can still enable the session.** Revoke grants you no longer need, used or not,
>   and keep `validUntil` short.

## What runs where

| Step                              | Where              | Costs                          |
| --------------------------------- | ------------------ | ------------------------------ |
| Build the account and the session | Owner, off chain   | Nothing                        |
| Sign the grant                    | Owner, off chain   | One signature per chain        |
| Pre-check an operation            | Agent, off chain   | Reads from the chain           |
| Enable the session                | On chain           | Part of the agent's first operation |
| Enforce policies                  | On chain           | Part of each operation's gas   |
| Revoke, update, extend, renew     | On chain           | One owner operation per chain  |
| Read status and usage             | Anyone, off chain  | Reads from the chain           |

## Next steps

- [Quickstart](./quickstart.md): the whole flow on Base Sepolia.
- [Sessions and policies](./sessions-and-policies.md): what a session may allow.
- [The grant lifecycle](./grant-lifecycle.md): every state a grant goes through.
- [Trust model](https://namera.ai/docs/contracts/trust-model): what you trust when you use Namera.
