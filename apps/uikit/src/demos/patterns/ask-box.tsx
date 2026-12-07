import { CodeBlock } from "@namera-ai/ui/code/code-block"
import { Kbd, KbdGroup } from "@namera-ai/ui/components/ui/kbd"
import { GrainGradient } from "@namera-ai/ui/surfaces/grain-gradient"
import { Preview } from "../../features/docs/preview.tsx"
import { AskBox } from "../../features/patterns/ask-box.tsx"

export const meta = {
  description: "Type what the agent may do. Namera drafts the session, and you review every line."
}

const SESSION = `const session = Session.from({
  signer: SessionKey.ecdsa(agent),
  validUntil: Session.expiresIn({ days: 7 }),
  policies: [
    Policy.spend({ token: USDC, amount: parseUnits("50", 6), period: "day" }),
    Policy.rateLimit({ count: 10, period: "hour" }),
    Policy.function({ address: UNISWAP, abi, functionName: "exactInputSingle" }),
    Policy.gas({ maxCost: parseEther("0.01"), period: "day" }),
  ],
})`

export default function AskBoxDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <div className="relative isolate grid min-h-[640px] w-full overflow-hidden rounded-[20px] bg-ink-0 shadow-hairline">
          <GrainGradient className="absolute inset-0 -z-1 h-full w-full opacity-85" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-1 bg-[radial-gradient(70%_60%_at_50%_40%,transparent,rgb(0_0_0/0.7))]"
          />
          <AskBox />
        </div>
      </Preview>

      <Preview label="What it writes" className="grid">
        <CodeBlock title="session.ts" lang="ts" highlight={[5, 6, 7, 8]} code={SESSION} />
      </Preview>

      <Preview label="Keys" className="gap-x-8 gap-y-3 text-sm text-fg-2">
        <span className="inline-flex items-center gap-2.5">
          <Kbd>↵</Kbd>
          Draft
        </span>
        <span className="inline-flex items-center gap-2.5">
          <KbdGroup>
            <Kbd>⇧</Kbd>
            <Kbd>↵</Kbd>
          </KbdGroup>
          New line
        </span>
      </Preview>
    </div>
  )
}
