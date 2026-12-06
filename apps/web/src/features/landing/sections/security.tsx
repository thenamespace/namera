import { Icon } from "@namera-ai/ui/icons/icon"
import {
  BlockedIcon,
  ChainsIcon,
  CodeIcon,
  GasIcon,
  InfoIcon,
  KeyIcon,
  PasskeyIcon,
  RevokeIcon,
  SpendIcon
} from "@namera-ai/ui/icons/set"
import { Section, SectionTitle } from "../primitives.tsx"

const features = [
  {
    icon: BlockedIcon,
    title: "Deny by default",
    body: "An agent can only make the calls a policy allows. Everything else fails before it runs."
  },
  {
    icon: KeyIcon,
    title: "Enforced on-chain",
    body: "Rules are checked by your account's modules, not by the agent's code or our servers."
  },
  {
    icon: PasskeyIcon,
    title: "Passkey owners",
    body: "Own the account with Face ID or a security key. Add up to 16 and require several to sign."
  },
  {
    icon: RevokeIcon,
    title: "Revoke everywhere",
    body: "One owner signature removes a session on every chain it was enabled on."
  },
  {
    icon: SpendIcon,
    title: "Shared budgets",
    body: "Several agents can draw on one limit, so a renewed or rotated agent can't start fresh."
  },
  {
    icon: GasIcon,
    title: "Capped gas",
    body: "Every session caps the gas it can spend, sponsored operations included."
  },
  {
    icon: ChainsIcon,
    title: "Replay-safe signatures",
    body: "Session signatures are bound to the session and the chain, so they can't be reused elsewhere."
  },
  {
    icon: InfoIcon,
    title: "Typed refusals",
    body: "Every blocked operation decodes to an error naming the policy, the numbers and a fix."
  },
  {
    icon: CodeIcon,
    title: "Verified contracts",
    body: "Apache-2.0 licensed and verified on each chain's explorer, at the same address everywhere."
  }
] as const

export function Security() {
  return (
    <Section className="grid gap-16">
      <SectionTitle
        tile="passkey"
        title="Security in every transaction"
        lede="The guarantees that matter when software holds a key to your money."
      />
      <ul className="m-0 grid list-none gap-x-12 gap-y-14 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <li key={feature.title} className="grid content-start gap-3">
            <Icon icon={feature.icon} size={18} className="text-fg-2" />
            <h3 className="m-0 text-[16px] font-medium tracking-[-0.015em] text-fg-1">{feature.title}</h3>
            <p className="m-0 text-[14.5px] leading-relaxed text-fg-3">{feature.body}</p>
          </li>
        ))}
      </ul>
      <p className="m-0 text-center text-[13.5px] text-fg-4">
        Namera v2 is a release candidate. Its contracts have had internal security reviews and no external audit yet.
      </p>
    </Section>
  )
}
