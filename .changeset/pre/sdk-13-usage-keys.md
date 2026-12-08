---
"@namera-ai/sdk": patch
---

`Policy.rateLimit` and `Policy.gas` take `usageKey` (32 non-zero bytes of hex): the limit is then counted with every
session of the account configured with the same key and period, so renewing an agent (a new session and key, the same
policies) no longer resets its daily count and gas. Each session checks the shared usage against its own budget; only
the owner chooses keys, and usage stays per account. The pre-sign check, `Grant.getStatus` (each limit's new
`usageKey`) and `Grant.check` read the shared counter, before the new session is enabled too. `Session.validate`
refuses a malformed or zero key (`INVALID_DATA`).
