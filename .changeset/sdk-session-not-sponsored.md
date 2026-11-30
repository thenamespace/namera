---
"@namera-ai/sdk": patch
---

A session made without `sponsored: true` refuses every paymaster, and the SDK now says so:

- the bundler helpers refuse an agent's account with a paymaster when its session isn't sponsored, before signing
  (`CompatError`, new code `SESSION_NOT_SPONSORED`, also in `Compat.check` and `Compat.matrix()`, version 2026-11-30);
- `Session.validate(session, { paymaster })` warns `SESSION_NOT_SPONSORED`;
- Smart Sessions' `PaymasterValidationNotEnabled` still decodes to `PolicyViolationError` `PaymasterNotAllowed`, whose
  message and hint now name the `sponsored: true` flag.

`Session.from` and the README document the flag.
