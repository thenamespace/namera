import { expect } from "@effect/vitest"
import { Bundler } from "@namera-ai/sdk"
import { type DevnetFixtures, devnetTest } from "devnet/vitest"
import { parseEther, parseUnits } from "viem"
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts"

import { createGrant } from "../src/01_getting-started/01_create-a-grant.ts"
import { pay } from "../src/01_getting-started/02_act-as-the-agent.ts"
import { review } from "../src/05_sessions-and-policies/01_review-a-session.ts"
import { revoke, status } from "../src/06_grants/01_track-and-revoke.ts"
import Docs from "./devnet.ts"

// Runs the examples' functions as the docs call them, with the devnet's client, bundler and a mock USDC in place of
// Base Sepolia's.

const test = devnetTest(Docs)

const newKey = () => privateKeyToAccount(generatePrivateKey())

/** The owner's grant for a fresh agent, with the account funded: ETH for gas and 50 USDC. */
const setup = async (first: DevnetFixtures<typeof Docs>["first"]) => {
  const owner = newKey()
  const sessionKey = newKey()
  const merchant = newKey().address
  const usdc = first.tokens.USDC.address
  // anvil's fees are about 1,000 times Base's, so the gas budget is too.
  const { account, token } = await createGrant({
    client: first.client,
    owner,
    agent: sessionKey.address,
    usdc,
    merchant,
    gasPerDay: parseEther("1")
  })
  await first.setBalance({ address: account, value: parseEther("1") })
  await first.tokens.fund(account, { USDC: parseUnits("50", 6) })
  const bundler = Bundler.from({ url: first.aa.bundler.url })
  return { owner, sessionKey, merchant, usdc, account, token, bundler }
}

test("the agent pays within the grant and is refused beyond it", async ({ first }) => {
  const { bundler, merchant, sessionKey, token, usdc } = await setup(first)
  const client = first.client

  const paid = await pay({ client, bundler, token, sessionKey, usdc, to: merchant, amount: parseUnits("10", 6) })
  expect(paid).toEqual({ sent: true })
  expect(await first.tokens.balances(merchant)).toMatchObject({ USDC: parseUnits("10", 6) })

  const refused = await pay({ client, bundler, token, sessionKey, usdc, to: merchant, amount: parseUnits("30", 6) })
  expect(refused).toMatchObject({ refused: "ArgumentRejected" })
})

test("anyone reads the grant's status, and the owner revokes it", async ({ first }) => {
  const { bundler, merchant, owner, sessionKey, token, usdc } = await setup(first)
  const client = first.client
  await pay({ client, bundler, token, sessionKey, usdc, to: merchant, amount: parseUnits("10", 6) })

  const before = await status({ client, token })
  expect(before.state).toBe("active")
  expect(before.limits).toContainEqual(expect.objectContaining({ kind: "spend", used: parseUnits("10", 6) }))

  expect(await revoke({ client, bundler, owner, token })).toBe("success")
  expect((await status({ client, token })).state).toBe("revoked")
})

test("review warns about a transfer to anyone and describes the session", () => {
  const { lines, problems, warnings } = review({ agent: newKey().address, usdc: newKey().address })
  expect(problems).toEqual([])
  expect(warnings.length).toBeGreaterThan(0)
  expect(lines.some((line) => line.includes("USDC"))).toBe(true)
})
