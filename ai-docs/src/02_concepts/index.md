---
title: "Concepts"
description: "Smart accounts, session keys, sessions and policies, grants and their lifecycle, multichain grants and the error model."
guides: "Concepts"
---

Read these before designing an integration. A **session** is what the agent may do. A **grant** is that session bound
to one account by the owner's signature. The first operation that uses a grant enables its session on chain; until
then the grant is only a signed message.
