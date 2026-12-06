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

const files = [
  {
    name: "owner.ts",
    code: `import { Grant, Policy, Session, SessionKey } from "@namera-ai/sdk"

const session = Session.from({
  signer: SessionKey.ecdsa(agentAddress),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.erc20Transfer({ token: USDC, to: [merchant] }),
    Policy.spend({ token: USDC, amount: 200_000000n, period: "day" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" })
  ]
})

// One signature from the owner. Nothing is sent on chain yet.
const grant = await Grant.create({ account, session })`
  },
  {
    name: "agent.ts",
    code: `import { Grant } from "@namera-ai/sdk"
import { createBundlerClient } from "viem/account-abstraction"

// A viem smart account that can only do what the grant allows.
const agent = await Grant.toAccount(client, { grant, signer: agentKey })
const bundler = createBundlerClient({ account: agent, client, transport: http(bundlerUrl) })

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

const frame = "h-[430px] rounded-[20px] bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-1)]"

export function Integrate() {
  return (
    <Section className="grid gap-12">
      <SectionTitle
        tile="sdk"
        title={
          <>
            Integrate <Highlight>in minutes</Highlight>
          </>
        }
        lede="A TypeScript SDK built on viem. Define what an agent may do, sign once, and hand it a key that can't do more."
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
            <CodeTabs files={files} label="Files" className="h-[430px]" />
          </Suspense>
        </LazyMount>
      </div>
    </Section>
  )
}
