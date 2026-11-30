---
"@namera-ai/sdk": patch
---

Grants stay at `version: 1` through the release candidates (versions start moving at the full release), so `isGrant`,
`Grant.parse` and `Grant.toAccount` read and write version 1 again.

**Grants made with 2.0.0-rc.0 must be re-created** (`Grant.create`): they were made for the earlier session contracts,
with ECDSA session keys encoded as `abi.encode(threshold, signers)`. `Grant.parse` and `Grant.toAccount` recognise such
an ECDSA grant by its id (that config's permission id) and refuse it with `GrantError` `Malformed`, with the new
`recreate: true` and a hint to create a new grant. A passkey grant from 2.0.0-rc.0 can't be told apart (its session key
encoding didn't change): it keeps naming the 2.0.0-rc.0 contracts it was made for; re-create it too.
