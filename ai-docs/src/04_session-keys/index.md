---
title: "Session keys"
description: "Creating the agent's session key, storing it safely, passkey session keys and multisig session keys."
guides: "Session keys"
---

The session key is the agent's secret: every operation needs its signature, so a leaked grant alone can't act. Create
it where the agent runs and send the owner only its address. On a server, keep it in a `Keystore`, never in source.
