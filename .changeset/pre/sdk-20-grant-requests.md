---
"@namera-ai/sdk": patch
---

`GrantRequest`: an agent asks an owner for a session. `GrantRequest.create({ session, account?, chainIds?, requester?,
reason?, expiresAt? })` builds a request around the session the agent proposes (with its session key);
`GrantRequest.serialize` writes canonical JSON or a compact `nmrq1_` token for a link or a QR code;
`GrantRequest.parse` reads either back, checking every field and rebuilding the session (`GrantError` `Malformed` or
`VersionUnsupported` otherwise); `GrantRequest.describe` puts it in plain language for the owner's review. The owner
signs `request.session`, or a tightened one, with `Grant.create`.
