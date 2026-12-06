import { Mark } from "@namera-ai/ui/components/brand/mark"
import { AgentAvatar, AvatarGroup, OwnerAvatar } from "@namera-ai/ui/components/ui/avatar"
import { Button } from "@namera-ai/ui/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle
} from "@namera-ai/ui/components/ui/card"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon } from "@namera-ai/ui/icons/set"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A surface that holds light: a pool on the left edge and a halo instead of a border."
}

const label = "font-mono text-[11px] leading-none font-medium tracking-[0.08em] text-fg-3 uppercase"

const FEATURES = [
  ["var(--tint-green)", "Spend limits", "50 USDC a day. The account refuses the 51st."],
  ["var(--tint-violet)", "Deny by default", "Name the contract and function, or it can't be called."],
  ["var(--tint-red)", "Revoke everywhere", "One signature removes the key on every chain."]
] as const

const PLANS = [
  { id: "read", name: "Read only", note: "No transfers", rows: ["balanceOf, allowance", "No gas sponsorship"] },
  { id: "spend", name: "Daily spend", note: "Most agents", rows: ["50 USDC / day", "60 calls / hour"] },
  { id: "custom", name: "Custom", note: "Soon", rows: ["Any function, any args", "Your limits"] }
] as const

function Kv({ rows }: { readonly rows: ReadonlyArray<readonly [string, string]> }) {
  return (
    <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[13px]">
      {rows.map(([key, value]) => [
        <dt key={`${key}-k`} className="text-fg-3">{key}</dt>,
        <dd key={`${key}-v`} className="m-0 text-right font-mono text-[12.5px] text-fg-1 tabular-nums">{value}</dd>
      ])}
    </dl>
  )
}

function Templates() {
  const [selected, setSelected] = useState("spend")
  return (
    <fieldset className="m-0 grid grid-cols-3 gap-4 border-0 p-0">
      <legend className="sr-only">Session template</legend>
      {PLANS.map((plan) => {
        const checked = selected === plan.id
        return (
          <label key={plan.id} className="grid" aria-label={plan.name}>
            <input
              type="radio"
              name="template"
              value={plan.id}
              checked={checked}
              disabled={plan.id === "custom"}
              onChange={() => setSelected(plan.id)}
              className="peer sr-only"
            />
            <Card variant="interactive">
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardAction>
                  {checked
                    ? <Icon icon={CheckIcon} className="text-fg-1" />
                    : <span className="text-xs text-fg-3">{plan.note}</span>}
                </CardAction>
              </CardHeader>
              <ul className="m-0 grid list-none gap-1.5 p-0 text-[13px] text-fg-3">
                {plan.rows.map((row) => <li key={row}>{row}</li>)}
              </ul>
            </Card>
          </label>
        )
      })}
    </fieldset>
  )
}

export default function CardDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Glow" className="grid grid-cols-3 gap-4 p-6">
        {FEATURES.map(([tint, title, body]) => (
          <Card key={title} variant="glow" tint={tint}>
            <CardMedia>
              <Mark size={84} className="text-fg-1 drop-shadow-[0_0_24px_rgb(255_255_255/0.25)]" />
            </CardMedia>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{body}</CardDescription>
            </CardHeader>
            <span />
          </Card>
        ))}
      </Preview>

      <Preview label="Default · live · inset" className="grid grid-cols-2 items-start gap-4 p-6">
        <Card>
          <span className={label}>Spent today</span>
          <div className="font-sans text-[34px] leading-none tracking-[-0.04em] text-fg-1 tabular-nums">
            31.25<small className="ml-1 text-[15px] tracking-[-0.01em] text-fg-3">/ 50 USDC</small>
          </div>
          <CardFooter>
            <span>research-agent</span>
            <span className="font-mono">Base</span>
          </CardFooter>
        </Card>

        <Card variant="live">
          <CardHeader>
            <div className="flex items-center gap-3">
              <AgentAvatar name="research-agent" tint="var(--tint-blue)" status="active" live />
              <div className="grid gap-1">
                <CardTitle className="text-sm">research-agent</CardTitle>
                <span className="font-mono text-xs text-fg-3">acting now</span>
              </div>
            </div>
            <CardAction>
              <span className="inline-flex h-[22px] items-center gap-1.5 rounded-[7px] bg-active/10 px-2 text-xs font-medium text-active shadow-[inset_0_0_0_0.75px_rgb(74_163_255/0.24)]">
                <i className="size-1.5 rounded-full bg-current shadow-[0_0_8px_currentColor]" />Live
              </span>
            </CardAction>
          </CardHeader>
          <Kv rows={[["Call", "transfer(0x52c9…, 12.5)"], ["Policy", "spend · 31.25 / 50"]]} />
        </Card>

        <Card variant="inset">
          <span className={label}>Account</span>
          <Kv rows={[["Account", "0x7a3f…c91e"], ["Validator", "WebAuthnValidator"], ["EntryPoint", "0.7"]]} />
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Grant.toAccount</CardTitle>
            <CardDescription>
              The agent signs with its own key. The account checks every call against the session.
            </CardDescription>
            <CardAction>
              <AvatarGroup max={3}>
                <OwnerAvatar address="0x7a3f9b21c0d4e5f6a7b8c9d0e1f2a3b4c5d6c91e" name="Ada Okafor" />
                <OwnerAvatar address="0x52c9e4b1a2f3d4c5b6a7980112233445566778aa" />
                <AgentAvatar name="trader" />
                <AgentAvatar name="payroll" />
                <AgentAvatar name="scout" />
              </AvatarGroup>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline">Read the API</Button>
          </CardContent>
        </Card>
      </Preview>

      <Preview label="Selectable · hover, press, focus, selected, disabled" className="block p-6">
        <Templates />
      </Preview>
    </div>
  )
}
