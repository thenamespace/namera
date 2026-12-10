---
"@namera-ai/sdk": patch
"@namera-ai/contracts": patch
---

Namera v2 is stable: `@namera-ai/sdk` and `@namera-ai/contracts` 2.0.0 publish under npm's `latest` tag, so
`pnpm add @namera-ai/sdk` installs version 2. The contracts keep their `v1` labels and addresses on every deployed
chain; from here, changed contract code ships under a new label. APIs marked `@stability experimental` can still change
in a minor release.
