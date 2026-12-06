import { CodeBlock, CodeCommand, CodeTabs } from "@namera-ai/ui/code/code-block"
import { Icon } from "@namera-ai/ui/icons/icon"
import { SdkIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description:
    "Shiki with the Namera theme: line numbers, highlighted lines, diffs, file tabs and a copy that confirms."
}

const files = [
  {
    name: "session.ts",
    highlight: [6, 7, 8, 9],
    code: `import { Policy, Session, SessionKey } from "@namera-ai/sdk"

export const session = Session.from({
  signer: SessionKey.ecdsa(agent),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.spend({ token: USDC, amount: 50_000_000n, period: "day" }),
    Policy.rateLimit({ count: 60, period: "hour" })
  ]
})`
  },
  {
    name: "grant.ts",
    highlight: [3, 4],
    code: `import { Grant } from "@namera-ai/sdk"

const grant = await Grant.create({ account, session, chain: base })
const token = Grant.serialize(grant, { format: "token" })
// nmr1_q8x…4fa2: hand this to the agent`
  },
  {
    name: "agent.ts",
    highlight: [4],
    code: `import { Grant } from "@namera-ai/sdk"

const grant = Grant.parse(process.env.NAMERA_GRANT)
const account = await Grant.toAccount(client, { grant, signer: agent })

await account.sendTransaction({ to: USDC, data })`
  }
]

const install = [
  { name: "pnpm", lang: "bash" as const, code: "pnpm add @namera-ai/sdk@rc viem effect" },
  { name: "npm", lang: "bash" as const, code: "npm install @namera-ai/sdk@rc viem effect" },
  { name: "bun", lang: "bash" as const, code: "bun add @namera-ai/sdk@rc viem effect" }
]

const wide = "block min-h-0 p-6"

export default function CodeBlockDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="File tabs" className={wide}>
        <CodeTabs files={files} label="Files" />
      </Preview>

      <Preview label="Install" className="grid min-h-0 grid-cols-2 items-start gap-4 p-6">
        <CodeTabs files={install} label="Package manager" gutter="prompt" icon={<Icon icon={SdkIcon} />} />
        <CodeCommand command="pnpm add @namera-ai/sdk@rc viem effect" />
      </Preview>

      <Preview label="Highlighted lines" className={wide}>
        <CodeBlock
          title="policies.ts"
          lang="ts"
          highlight={[3, 4, 5, 6, 7]}
          code={`const policies = [
  Policy.spend({ token: USDC, amount: 50_000_000n, period: "day" }),
  Policy.function({
    address: UNISWAP_ROUTER,
    abi: routerAbi,
    functionName: "exactInputSingle"
  }),
  Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
]`}
        />
      </Preview>

      <Preview label="Diff" className={wide}>
        <CodeBlock
          title="limits.ts"
          lang="ts"
          removed={[2]}
          added={[3]}
          code={`const policies = [
  Policy.spend({ token: USDC, amount: 25_000_000n, period: "day" }),
  Policy.spend({ token: USDC, amount: 50_000_000n, period: "day" }),
  Policy.rateLimit({ count: 60, period: "hour" })
]`}
        />
      </Preview>

      <Preview label="Bare" className={wide}>
        <CodeBlock bare gutter="none" lang="json" code={`{ "chainId": 8453, "account": "0x7a3f…c91e" }`} />
      </Preview>
    </div>
  )
}
