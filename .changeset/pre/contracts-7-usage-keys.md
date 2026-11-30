---
"@namera-ai/contracts": patch
---

`RateLimitPolicy` and `GasPolicy` take an optional usage key. `initData` is exactly two words, `abi.encode(budget,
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
