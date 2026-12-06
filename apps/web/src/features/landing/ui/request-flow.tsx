import { Icon } from "@namera-ai/ui/icons/icon"
import { ExpiryIcon, PasskeyIcon, SpendIcon, TransferIcon } from "@namera-ai/ui/icons/set"
import { Window } from "./window.tsx"

/** The agent's side: it asks for what it needs and gets a link to send its owner. */
export function AgentTerminal() {
  return (
    <Window title="Terminal">
      <div className="grid gap-2.5 p-5 font-mono text-[12.5px] leading-relaxed">
        <span className="text-fg-1">
          <span className="text-fg-4">&gt;</span>pay this week's invoices from Acme
        </span>
        <span className="text-fg-3">I need permission to pay acme.eth. Requesting access:</span>
        <span className="grid gap-0.5 border-l-2 border-[#4a3fb3] ps-3 text-fg-2">
          <span>pay acme.eth</span>
          <span>up to 1,500 USDC a week</span>
          <span>for 7 days</span>
        </span>
        <span className="text-fg-3">
          Approve here:{" "}
          <span className="text-[#c3bbff] underline decoration-[#4a3fb3] underline-offset-4">
            namera.ai/approve#nmrq1_9fK2…
          </span>
        </span>
        <span className="text-fg-4">
          waiting for approval<span className="animate-pulse">…</span>
        </span>
      </div>
    </Window>
  )
}

const asks = [
  { icon: TransferIcon, text: "Pay acme.eth" },
  { icon: SpendIcon, text: "Up to 1,500 USDC a week" },
  { icon: ExpiryIcon, text: "Expires in 7 days" }
] as const

/** The owner's side: the same request in plain words, approved with a passkey. */
export function ApprovalCard() {
  return (
    <Window title="Approve request">
      <div className="grid gap-5 p-5">
        <div className="grid gap-1">
          <span className="text-[15px] font-medium text-fg-1">invoice-agent asks for access</span>
          <span className="text-[13.5px] text-fg-3">"To pay this week's invoices from Acme."</span>
        </div>
        <ul className="m-0 grid list-none gap-2 p-0">
          {asks.map((ask) => (
            <li
              key={ask.text}
              className="flex items-center gap-3 rounded-xl bg-[#0e0f11] px-3 py-2.5 text-[14px] text-fg-1 shadow-[inset_0_0_0_1px_var(--line-1)]"
            >
              <Icon icon={ask.icon} size={15} className="text-fg-3" />
              {ask.text}
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <span className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-white text-[14px] font-medium text-black">
            <Icon icon={PasskeyIcon} size={15} />
            Approve with passkey
          </span>
          <span className="flex h-10 items-center rounded-xl bg-ink-3 px-4 text-[14px] text-fg-2 shadow-[inset_0_0_0_1px_var(--line-2)]">
            Adjust
          </span>
        </div>
      </div>
    </Window>
  )
}
