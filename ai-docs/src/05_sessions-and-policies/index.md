---
title: "Sessions and policies"
description: "Defining a session and choosing its policies: spend limits, allowed calls, argument conditions, rate limits, gas caps, signing and approvals."
guides: "Sessions and policies"
---

A session denies everything by default. Each policy either allows something (a call, a signature) or limits it (spend,
value, rate, gas). Every call must be allowed by a call policy and fit within every limit. Run `Session.validate`
on every session you build, and fix its problems before signing.
