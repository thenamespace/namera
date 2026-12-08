import { lazy, Suspense } from "react"
import { LazyMount } from "../lazy-mount.tsx"
import { Highlight, Section, SectionTitle } from "../primitives.tsx"

// The highlighted code (shiki) loads as the section nears; its frame holds the space meanwhile.
const CodeTabs = lazy(() => import("@namera-ai/ui/code/code-block").then((module) => ({ default: module.CodeTabs })))

const runtimes = [
  ["TypeScript", "typescript"],
  ["Node.js", "nodedotjs"],
  ["Bun", "bun"],
  ["Deno", "deno"],
  ["Workers", "cloudflareworkers"],
  ["Browsers", "googlechrome"]
] as const

// The whole lifecycle, in order: the owner's account, the session, the grant, the agent's first operation, revoke.
const files = [
  {
    name: "account.ts",
    code: `import { KernelAccount } from "@namera-ai/sdk"
import { createPublicClient, http } from "viem"
import { base } from "viem/chains"

const client = createPublicClient({ chain: base, transport: http() })

// A Kernel 3.3 smart account, owned by your key or passkey.
const account = await KernelAccount.from({ client, owner })`
  },
  {
    name: "session.ts",
    code: `import { Policy, Session, SessionKey } from "@namera-ai/sdk"

// Deny by default: the agent may only do what these policies allow.
const session = Session.from({
  signer: SessionKey.ecdsa(agentAddress),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [merchant] }),
    Policy.spend({ token: USDC, amount: 200_000000n, period: "day" }),
    Policy.rateLimit({ count: 20, period: "hour" })
  ]
})`
  },
  {
    name: "grant.ts",
    code: `import { Grant } from "@namera-ai/sdk"

// One signature from the owner. Nothing is sent on chain yet.
const grant = await Grant.create({ account, session })

// Hand the agent a token: it carries the session, never your key.
const token = Grant.serialize(grant, { format: "token" }) // "nmr1_…"`
  },
  {
    name: "agent.ts",
    code: `import { Grant } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

// The agent's own viem account, limited to what the grant allows.
const agent = await Grant.toAccount(client, { grant: Grant.parse(token), signer: agentKey })
const bundler = createBundlerClient({ account: agent, client, transport: http(bundlerUrl) })

// Within the rules, it goes through. Outside them, it fails on chain.
await bundler.sendUserOperation({ calls: [pay(merchant, 25_000000n)] })`
  },
  {
    name: "revoke.ts",
    code: `import { Grant } from "@namera-ai/sdk"

// Ends the session on every chain it was enabled on.
await Grant.revoke([ownerOnBase, ownerOnOptimism], { grant })

await Grant.getStatus(client, { grant }) // { state: "revoked", … }`
  }
]

const frame = "h-[364px] rounded-[20px] bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-1)]"

export function Integrate() {
  return (
    <Section data-section="integrate" className="grid gap-12">
      <SectionTitle
        tile="sdk"
        title={
          <>
            Integrate <Highlight>in minutes</Highlight>
          </>
        }
        lede="A TypeScript SDK built on viem. Create an account, define a session, sign once, and hand the agent a key that can't do more."
      />
      <ul className="m-0 flex list-none flex-wrap justify-center gap-2.5 p-0">
        {runtimes.map(([name, file]) => (
          <li
            key={name}
            className="grid w-[88px] justify-items-center gap-2 rounded-xl bg-[#0a0a0c] py-3 text-[12px] text-fg-3 shadow-[inset_0_0_0_1px_var(--line-1)]"
          >
            <img src={`/logos/runtimes/${file}.svg`} alt="" width={20} height={20} loading="lazy" />
            {name}
          </li>
        ))}
      </ul>
      <div className="mx-auto w-full max-w-4xl">
        <LazyMount margin="400px" fallback={<div className={frame} />}>
          <Suspense fallback={<div className={frame} />}>
            <CodeTabs files={files} label="Files" fade={false} className="h-[364px]" />
          </Suspense>
        </LazyMount>
      </div>
    </Section>
  )
}
