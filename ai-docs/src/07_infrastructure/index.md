---
title: "Infrastructure"
description: "Choosing a bundler, sponsoring gas with a paymaster and checking that a bundler and paymaster work with Namera."
guides: "Infrastructure"
---

Operations go through an ERC-4337 bundler. `Bundler.*` returns the transport options for viem's
`createBundlerClient` for each supported vendor, and `Paymaster.*` does the same for sponsorship. Use `Compat` to
check a pairing before relying on it.
