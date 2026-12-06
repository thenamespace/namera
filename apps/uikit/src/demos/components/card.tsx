import { Avatar, AvatarFallback, AvatarGroup, AvatarStatus } from "@namera-ai/ui/components/ui/avatar"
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
import { CheckIcon, CodeIcon, GlobeIcon, SettingsIcon } from "@namera-ai/ui/icons/set"
import { useState } from "react"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "A black surface with one 1px edge. Interactive cards brighten their edge on hover."
}

const label = "font-mono text-[11px] leading-none font-medium tracking-[0.08em] text-fg-3 uppercase"

const FEATURES = [
  [CodeIcon, "Developer first", "Typed APIs and clear errors, so you ship faster."],
  [GlobeIcon, "Global by default", "Served from the edge, close to every user."],
  [SettingsIcon, "Configurable", "Sensible defaults you can change when you need to."]
] as const

const PLANS = [
  { id: "free", name: "Free", note: "$0", rows: ["1 project", "Community support"] },
  { id: "pro", name: "Pro", note: "$20 / mo", rows: ["Unlimited projects", "Email support"] },
  { id: "team", name: "Team", note: "Soon", rows: ["Shared workspaces", "Priority support"] }
] as const

const TEAM = ["Olivia Martin", "Jackson Lee", "Isabella Nguyen", "William Kim", "Sofia Davis"]

const initials = (name: string) => name.split(" ").map((word) => word[0]).join("")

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
  const [selected, setSelected] = useState("pro")
  return (
    <fieldset className="m-0 grid grid-cols-3 gap-4 border-0 p-0">
      <legend className="sr-only">Plan</legend>
      {PLANS.map((plan) => {
        const checked = selected === plan.id
        return (
          <label key={plan.id} className="grid" aria-label={plan.name}>
            <input
              type="radio"
              name="plan"
              value={plan.id}
              checked={checked}
              disabled={plan.id === "team"}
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
    <div className="grid gap-16">
      <Preview label="Media" className="grid grid-cols-3 gap-4">
        {FEATURES.map(([icon, title, body]) => (
          <Card key={title} variant="media">
            <CardMedia>
              <span className="grid size-20 place-items-center rounded-[22px] bg-ink-3 text-fg-1 shadow-hairline">
                <Icon icon={icon} size={32} />
              </span>
            </CardMedia>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{body}</CardDescription>
            </CardHeader>
            <span />
          </Card>
        ))}
      </Preview>

      <Preview label="Default · live · inset" className="grid grid-cols-2 items-start gap-4">
        <Card>
          <span className={label}>Total revenue</span>
          <div className="font-sans text-[34px] leading-none tracking-[-0.04em] text-fg-1 tabular-nums">
            $45,231<small className="ml-1 text-[15px] tracking-[-0.01em] text-fg-3">.89</small>
          </div>
          <CardFooter>
            <span>+20.1% from last month</span>
            <span className="font-mono">March</span>
          </CardFooter>
        </Card>

        <Card variant="live">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Avatar kind="agent">
                <AvatarFallback>
                  <Icon icon={CodeIcon} />
                </AvatarFallback>
                <AvatarStatus tone="active" live />
              </Avatar>
              <div className="grid gap-1">
                <CardTitle className="text-sm">web-app</CardTitle>
                <span className="font-mono text-xs text-fg-3">deploying now</span>
              </div>
            </div>
            <CardAction>
              <span className="inline-flex h-[22px] items-center gap-1.5 rounded-[7px] bg-[#0d1d30] px-2 text-xs font-medium text-active shadow-[inset_0_0_0_1px_#1b3a5e]">
                <i className="size-1.5 rounded-full bg-current" />Building
              </span>
            </CardAction>
          </CardHeader>
          <Kv rows={[["Branch", "main"], ["Commit", "a1b2c3d · Fix header"]]} />
        </Card>

        <Card variant="inset">
          <span className={label}>Order</span>
          <Kv rows={[["Order", "#3210"], ["Status", "Shipped"], ["Total", "$129.00"]]} />
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Alpha</CardTitle>
            <CardDescription>
              A shared workspace for the design team. Five members, three open tasks.
            </CardDescription>
            <CardAction>
              <AvatarGroup max={3}>
                {TEAM.map((name) => (
                  <Avatar key={name}>
                    <AvatarFallback>{initials(name)}</AvatarFallback>
                  </Avatar>
                ))}
              </AvatarGroup>
            </CardAction>
          </CardHeader>
          <CardContent>
            <Button size="sm" variant="outline">Open project</Button>
          </CardContent>
        </Card>
      </Preview>

      <Preview label="Selectable · hover, press, focus, selected, disabled">
        <Templates />
      </Preview>
    </div>
  )
}
