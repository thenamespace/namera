---
"@namera-ai/contracts": patch
---

`PackedPolicyBase.initializeWithMultiplexer` refuses, with `InvalidPackedConfig`, a packed configuration that isn't
whole words or that `_wordCount` doesn't read back exactly. A stored configuration has no length word, so a policy
built on the base (an integrator's) whose `_wordCount` disagreed with its `_pack` would have read an earlier, longer
configuration's words. Namera's policies always agreed. Bytecode changed for `AllowPolicy`, `ApprovalPolicy`,
`ArgPolicy`, `SpendPolicy`, `ValuePolicy`, `RateLimitPolicy` and `GasPolicy`, so their `addressV1` is new; each
configured policy costs about 100 gas more to enable.
