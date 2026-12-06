import { Icon } from "@namera-ai/ui/icons/icon"
import { ChainsIcon, CodeIcon, GasIcon, InfoIcon, KeyIcon, PasskeyIcon } from "@namera-ai/ui/icons/set"
import { Section, SectionTitle } from "../primitives.tsx"

const features = [
  {
    icon: PasskeyIcon,
    title: "Passkeys, not seed phrases",
    body: "Own the account with Face ID or a security key. Add up to 16 and require two to sign."
  },
  {
    icon: GasIcon,
    title: "Gas without ETH",
    body: "Sponsor the agent's gas or let it pay in USDC. The session still caps what it spends."
  },
  {
    icon: ChainsIcon,
    title: "Every chain at once",
    body: "One approval covers the same account on several chains. One revoke ends it on all of them."
  },
  {
    icon: InfoIcon,
    title: "Clear refusals",
    body: "Every blocked transaction says which rule stopped it and what's left, so agents can recover."
  },
  {
    icon: KeyIcon,
    title: "Keys stay where they are",
    body: "The agent signs with its own key. Yours never leaves your device."
  },
  {
    icon: CodeIcon,
    title: "Built on standards",
    body: "A Kernel smart account with ERC-7579 modules. Works with any ERC-4337 bundler."
  }
] as const

export function Features() {
  return (
    <Section className="grid gap-14">
      <SectionTitle title="Everything an agent needs to pay safely" />
      <ul className="m-0 grid list-none gap-x-10 gap-y-12 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <li key={feature.title} className="grid content-start gap-3">
            <span className="grid size-9 place-items-center rounded-xl bg-ink-2 text-fg-1 shadow-[inset_0_0_0_1px_var(--line-2)]">
              <Icon icon={feature.icon} size={17} />
            </span>
            <h3 className="m-0 text-[16px] font-medium tracking-[-0.015em] text-fg-1">{feature.title}</h3>
            <p className="m-0 text-[14.5px] leading-relaxed text-fg-3">{feature.body}</p>
          </li>
        ))}
      </ul>
      <p className="m-0 rounded-2xl bg-ink-1 px-5 py-4 text-center text-[14px] text-fg-3 shadow-[inset_0_0_0_1px_var(--line-1)]">
        <span className="text-warn">Release candidate.</span>{" "}
        The contracts have had internal security reviews, not an external audit yet. Start with small amounts.
      </p>
    </Section>
  )
}
