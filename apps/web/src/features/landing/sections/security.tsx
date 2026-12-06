import { site } from "../../../lib/site.ts"
import { Section, SectionHeader } from "../primitives.tsx"

const facts = [
  [
    "Unaudited",
    "Version 2 is a release candidate. Its contracts have had internal security reviews only: no external audit, and no bug bounty yet. Use small amounts."
  ],
  ["Reviewed internally", "Every contract went through internal security reviews before this release candidate."],
  ["Apache-2.0", "The SDK and the contracts are Apache-2.0 licensed."],
  ["Your keys stay yours", "The agent holds a session key. Your owner key or passkey never leaves your device."]
] as const

export function Security() {
  return (
    <Section className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <SectionHeader
        eyebrow="Security"
        title="What we can promise, and what we can't yet."
        lede={
          <>
            Report a vulnerability as{" "}
            <a
              href={`${site.github}/blob/main/SECURITY.md`}
              className="text-fg-1 underline decoration-line-3 underline-offset-4"
            >
              SECURITY.md
            </a>{" "}
            describes.
          </>
        }
      />
      <dl className="m-0 grid gap-px overflow-hidden rounded-[22px] bg-line-1 shadow-[inset_0_0_0_1px_var(--line-1)] sm:grid-cols-2">
        {facts.map(([title, body], index) => (
          <div key={title} className="grid content-start gap-2 bg-ink-0 p-6">
            <dt className={index === 0 ? "font-medium text-warn" : "font-medium text-fg-1"}>{title}</dt>
            <dd className="m-0 text-sm leading-relaxed text-fg-3">{body}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}
