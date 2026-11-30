---
"@namera-ai/sdk": patch
---

New `Grant.laneNonceKey(lane)`, `Grant.laneOf(nonceKey)` and `Grant.lanes` (in both the Promise and the Effect entries):
how a `Grant.toAccount` lane maps to Kernel's EntryPoint nonce key for Smart Sessions (`0x00 ‖ 0x01 ‖ SmartSession ‖
lane`), so integrators no longer reimplement Kernel's nonce-key layout.
