---
"@namera-ai/sdk": patch
---

`Policy.spend` and `Policy.value` take a `usageKey`, as `Policy.rateLimit` and `Policy.gas` do: every session of the
account configured with the same key shares the spending (per token and period) or the native value sent, each
checking it against its own budget, so a renewed, rotated or second agent doesn't get a fresh budget. The check before
signing, `Grant.getStatus` and `Grant.getRemainingLimit` read the shared counter, also before the new session is
enabled. A session's spend limits share one key or none (`Session.validate`: `CONFLICTING_LIMITS`). Needs the
redeployed `SpendPolicy` and `ValuePolicy`.
