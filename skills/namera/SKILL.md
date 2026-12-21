---
name: namera
description: Use Namera to give an AI agent scoped, revocable access to a smart account wallet. Use when writing, reviewing or debugging code that uses @namera-ai/sdk, session keys, grants, spend limits or call policies, or when an agent needs to transact from a user's wallet without holding its private key.
---

# Using Namera

Find the workspace that runs the owner's app or the agent. Check its package manager and the installed version of
`@namera-ai/sdk`. If you are setting Namera up, add `@namera-ai/sdk` and `viem` with the project's package manager.

Read `node_modules/@namera-ai/sdk/AGENTS.md` in full. Follow the links for the task at hand. The guides, API
reference and source in that package match the version you are using.

- If dependencies are hoisted, resolve `@namera-ai/sdk/package.json` from the workspace and look alongside it.
- If the installed package has no `AGENTS.md`, it predates the bundled guides: read <https://namera.ai/llms.txt>. Check signatures
  against the installed types before using an example from the website.
- When configuring an agent for the project, add a short pointer to the installed guide in the project's
  instructions. Keep the existing instructions.

## Before you write code

Decide which side the task is on. The owner's app builds the account, defines the session and signs the grant. The
agent parses the grant and sends operations with its session key. Never move the owner's key to the agent's side.

Follow the rules in `AGENTS.md`: allow only the calls the agent needs, limit what it can spend, set an expiry, run
`Session.validate` and fix its problems before signing, keep keys out of code and logs, and handle errors by their
tag. Use Base Sepolia until the integration and its revocation work.

## Working with an existing integration

Read the failing call or refusal before changing a policy. A `PolicyViolationError` means the session refused the
operation: check whether the operation is wrong before widening the session. Never replace a narrow policy with
`Policy.anyCall` or remove a limit to make a call pass. Report the change the owner would need to sign instead.
