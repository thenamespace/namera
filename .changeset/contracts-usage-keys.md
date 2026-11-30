---
"@namera-ai/contracts": patch
---

`RateLimitPolicy` and `GasPolicy` take an optional usage key: `initData` `abi.encode(budget, period, bytes32 usageKey)`
counts under `(usageKey, multiplexer)` for the account instead of under the session's configuration, so sessions with
the same key share one count and gas budget per period (a renewed agent keeps its day). The two-word `initData` is
unchanged. New view `usageOfKey(usageKey, multiplexer, account, tag, period, time)`; `usage` reads a keyed session's
shared counter. Budgets of these two policies clamp at 2^207 − 1 (bit 207 marks a keyed configuration).

Bytecode changed for `RateLimitPolicy`, `GasPolicy`, `SpendPolicy` and `ValuePolicy` (the shared `LimitPolicy` now
charges a scope), so their CREATE2 addresses (`addressV1`) are new. Gas: an unkeyed USE costs about 325 more per
`GasPolicy` or `RateLimitPolicy`, a keyed one 2,100 more (its key's slot), and a keyed ENABLE one more stored word.
