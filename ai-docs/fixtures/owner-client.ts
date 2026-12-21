import { Bundler } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

import { account, client } from "./account.ts"

export const ownerClient = createBundlerClient({
  account,
  client,
  ...Bundler.pimlico({ apiKey: process.env["PIMLICO_API_KEY"] as string })
})
