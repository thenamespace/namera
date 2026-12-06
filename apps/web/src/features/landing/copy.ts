import { absoluteUrl } from "../../lib/site.ts"

/** What "Setup prompt" copies: an instruction any coding agent can follow from the docs. */
export const setupPrompt = `Read ${
  absoluteUrl("/llms.txt")
} and add Namera to this project: give my agent a session with a daily USDC spending limit, an allowed recipient and a 7-day expiry, then show me the grant to approve.`
