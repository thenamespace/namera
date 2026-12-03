---
"@namera-ai/sdk": patch
---

Grant lifecycle helpers for owners:

- `Grant.update` takes `validAfter` and `validUntil`, and `Grant.extend` / `extendSync` move a grant's window alone:
  the same session, agent and permission id, so its limits keep what they used.
- `Grant.renew` / `renewSync` / `renewCalls` give a grant a new session key in one owner operation: the old session is
  removed and one with the same policies, a new key and a new permission id is enabled. Limits with a `usageKey` keep
  counting; a limit without one is refused with the new `GrantError` reason `UsageNotShared`, unless `resetUsage:
  true`.
- `Grant.revokeAll` / `revokeAllSync` revoke every session Smart Sessions has enabled for the owner's account, grants
  at hand or not, plus the unused enable signatures of the `grants` passed: the panic button for a compromised agent.
- The viem decorator's `client.namera.grant` has all six.
