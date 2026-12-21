---
title: "Grants"
description: "Signing a grant, handing it to an agent, acting as the agent, checking calls, tracking, renewing and revoking grants."
guides: "Grants"
---

The owner's app creates and serializes the grant (`Grant.create`, `Grant.serialize`). The agent parses it
(`Grant.parse`) and turns it into a viem smart account (`Grant.toAccount`) signed by its session key. Anyone can read
a grant's status with `Grant.getStatus`. Revoke with `Grant.revoke`, or `Grant.revokeAll` for every session at once.
