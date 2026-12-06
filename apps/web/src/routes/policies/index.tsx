import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { IndexShell } from "../../features/content/article.tsx"
import { Tag } from "../../features/content/tag.tsx"
import { seo } from "../../lib/seo.ts"
import { policySource } from "../../lib/source.ts"
import { policyKinds } from "../../lib/taxonomy.ts"

const listPolicies = createServerFn({ method: "GET" }).handler(() =>
  policySource.getPages().map((page) => ({
    url: page.url,
    title: page.data.title,
    builder: page.data.builder,
    kind: page.data.kind,
    source: page.data.source,
    summary: page.data.summary
  }))
)

export const Route = createFileRoute("/policies/")({
  loader: () => listPolicies(),
  head: () =>
    seo({
      title: "Policies",
      description:
        "Every rule a Namera session can enforce: what an agent may call, how much, how often, and what it may sign.",
      path: "/policies"
    }),
  component: PoliciesIndex
})

const kindTitles = { call: "Call policies", limit: "Limits", signing: "Signing", execution: "Execution" } as const

function PoliciesIndex() {
  const policies = Route.useLoaderData()
  return (
    <IndexShell
      eyebrow="Policies"
      title={
        <>
          What an agent <em>may</em> do.
        </>
      }
      lede="A session allows nothing until a call policy allows it. Limits then cap how much and how often. Every policy is enforced by your account's contracts, not by the agent."
    >
      <div className="grid gap-14">
        {policyKinds.map((kind) => {
          const group = policies.filter((policy) => policy.kind === kind)
          if (group.length === 0) return null
          return (
            <section key={kind} className="grid gap-5">
              <h2 className="m-0 font-sans text-title font-medium text-fg-1">{kindTitles[kind]}</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((policy) => (
                  <Link
                    key={policy.url}
                    to={policy.url}
                    className="grid content-start gap-3 rounded-2xl p-5 shadow-[inset_0_0_0_1px_var(--line-1)] transition-shadow duration-(--duration-fast) hover:shadow-[inset_0_0_0_1px_var(--line-3)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <code className="font-mono text-[13px] text-fg-1">{policy.builder}</code>
                      {policy.source === "community" && <Tag>Community</Tag>}
                    </div>
                    <span className="text-sm leading-relaxed text-fg-2">{policy.summary}</span>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </IndexShell>
  )
}
