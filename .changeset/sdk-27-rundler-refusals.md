---
"@namera-ai/sdk": patch
---

`NameraError.decode` reads the EntryPoint code from Rundler's (Alchemy's bundler) refusals that don't print one: an
account that can't pay its prefund decodes to `Rejected` with `aa: "AA21"`, and an invalid account signature to
`aa: "AA24"`, as Alto and the other bundlers report them.
