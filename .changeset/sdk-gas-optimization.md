---
"@namera-ai/sdk": patch
---

Follows the cheaper session contracts (see `@namera-ai/contracts`): sessions enable for 29–32% less gas and are used
for 7–9% less.

- **Grants are version 2; version 1 grants don't carry over.** They were made for the earlier contracts: other
  addresses, and ECDSA session keys encoded as `abi.encode(threshold, signers)`, so their permission ids are no
  session's now. `Grant.parse` and `Grant.toAccount` refuse them with `GrantError` `VersionUnsupported`, whose hint
  asks for a new grant (`Grant.create`).
- **ECDSA session keys are packed** (`SessionKey.toValidatorData`: `threshold ‖ signers`, 21 bytes for 1-of-1) and take
  up to 115 signers (69 before).
- **ENABLE operations are uncompressed.** The agent's first operation carries the whole session, so one over
  ERC-7562's 8,192-byte limit is refused before the session key signs, with the new `GrantError` reason
  `EnableTooLarge` (`size`, `max`): enable such a session from the owner first (`Grant.install`).
- `Session.validate` reports `CONFIG_TOO_LARGE` for more than 32,767 `Policy.spend` limits, and for call conditions an
  `ArgPolicy` can't hold (offsets from 2^216 − 1, more than 65,535 words).
