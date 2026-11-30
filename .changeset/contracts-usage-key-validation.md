---
"@namera-ai/contracts": patch
"@namera-ai/sdk": patch
---

`RateLimitPolicy` and `GasPolicy` take `initData` of exactly two words (`abi.encode(budget, period)`) or three
(`abi.encode(budget, period, bytes32 usageKey)`) and refuse any other length and the zero usage key with
`InvalidLimit(0)`: trailing bytes no longer read as a usage key, and a zero third word no longer puts sessions on one
shared counter. `Session.from` mirrors it: a zero `usageKey` on `Policy.rateLimit` or `Policy.gas` is `INVALID_DATA`.
Bytecode changed for both policies, so their `addressV1` is new.
