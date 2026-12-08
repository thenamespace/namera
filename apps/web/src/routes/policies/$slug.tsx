import { CopyButton } from "@namera-ai/ui/code/copy-button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowUpRightIcon } from "@namera-ai/ui/icons/set"
import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { useEffect } from "react"
import { AgentDirective } from "../../features/content/agent-directive.tsx"
import { Footer } from "../../features/shell/footer.tsx"
import { track, trackView } from "../../lib/analytics/client.ts"
import { policyContent } from "../../lib/content.tsx"
import { policyContract } from "../../lib/policy-contracts.ts"
import { seo } from "../../lib/seo.ts"
import { absoluteUrl } from "../../lib/site.ts"
import { policySource } from "../../lib/source.ts"
import { breadcrumbs, graph, organizationId, websiteId } from "../../lib/structured-data.ts"

const KIND_LABELS = {
  call: "Call policy",
  limit: "Limit",
  signing: "Signing policy",
  execution: "Execution policy",
  custom: "Custom policy"
} as const

const MORE_HEADINGS = {
  call: "More call policies",
  limit: "More limits",
  signing: "More signing policies",
  execution: "More execution policies",
  custom: "More custom policies"
} as const

const loadPolicy = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(({ data: slug }) => {
    const page = policySource.getPage([slug])
    if (page === undefined) throw notFound()
    const { name, summary, kind, contracts, builder } = page.data
    const more = policySource.getPages()
      .filter((other) => other.url !== page.url && other.data.kind === kind)
      .map((other) => ({
        url: other.url,
        name: other.data.name,
        summary: other.data.summary
      }))
    return {
      path: page.path,
      url: page.url,
      name,
      summary,
      builder,
      slug,
      contracts: contracts.flatMap((contract) => policyContract(contract) ?? []),
      kind,
      more
    }
  })

export const Route = createFileRoute("/policies/$slug")({
  loader: async ({ params }) => {
    const data = await loadPolicy({ data: params.slug })
    await policyContent.preload(data.path)
    return data
  },
  head: ({ loaderData: policy }) =>
    policy === undefined ? {} : seo({
      title: `${policy.name} policy`,
      image: `/policies/${policy.slug}.webp`,
      description: policy.summary,
      path: policy.url,
      keywords: [`${policy.name} policy`, policy.builder, KIND_LABELS[policy.kind], "Namera policies"],
      jsonLd: graph(
        {
          "@type": "TechArticle",
          "@id": `${absoluteUrl(policy.url)}#article`,
          headline: policy.name,
          description: policy.summary,
          url: absoluteUrl(policy.url),
          publisher: { "@id": organizationId },
          about: { "@id": absoluteUrl("/#sdk") },
          isPartOf: { "@id": websiteId }
        },
        breadcrumbs([["Policies", "/policies"], [policy.name, policy.url]])
      )
    }),
  component: PolicyPage
})

function PolicyPage() {
  const policy = Route.useLoaderData()
  useEffect(() => trackView("policy_viewed", { slug: policy.slug, kind: policy.kind }), [policy.slug, policy.kind])
  return (
    <>
      <main id="main" className="w-full px-5 pt-12 pb-28 sm:px-8">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-6xl">
          <Link
            to="/policies"
            className="inline-flex items-center gap-1.5 text-[15px] text-fg-2 no-underline transition-colors hover:text-fg-1"
          >
            <span aria-hidden="true">‹</span> All policies
          </Link>
        </nav>

        <article className="mx-auto mt-12 max-w-6xl">
          <AgentDirective markdownUrl={`${policy.url}.md`} />
          <header className="mx-auto grid max-w-[46rem] justify-items-center gap-5 text-center">
            <p className="m-0 text-[15px] text-fg-3">{KIND_LABELS[policy.kind]}</p>
            <h1 className="m-0 bg-[linear-gradient(to_right_bottom,#fff_30%,rgb(255_255_255/0.55))] bg-clip-text pb-[0.08em] font-display text-[clamp(40px,5.4vw,68px)] leading-[1.04] font-normal tracking-[-0.012em] text-balance text-transparent">
              {policy.name}
            </h1>
            <p className="m-0 text-[17px] leading-relaxed text-pretty text-fg-2">{policy.summary}</p>
          </header>

          <div className="mx-auto mt-14 max-w-[680px]">
            {policyContent.useContent(policy.path)}
            {policy.contracts.length > 0 && (
              <section aria-labelledby="deployments" className="mt-16 grid gap-5">
                <h2 id="deployments" className="m-0 text-[22px] font-medium tracking-[-0.03em] text-fg-1">
                  Deployments
                </h2>
                <p className="m-0 text-[15px] leading-relaxed text-fg-2">
                  The contracts that enforce it. Each has the same address on every chain it is deployed to.
                </p>
                {policy.contracts.map((contract) => (
                  <div key={contract.name} className="grid gap-3 rounded-2xl p-5 shadow-hairline">
                    <div className="flex items-center justify-between gap-3">
                      <code className="font-mono text-[14px] text-fg-1">{contract.name}</code>
                      <CopyButton
                        value={contract.address}
                        label={`Copy the ${contract.name} address`}
                        onCopied={() =>
                          track("policy_address_copied", { slug: policy.slug, contract: contract.name })}
                      />
                    </div>
                    <code className="font-mono text-[13px] break-all text-fg-2">{contract.address}</code>
                    <div className="flex flex-wrap gap-1.5">
                      {contract.chains.map((chain) => (
                        <a
                          key={chain.name}
                          href={chain.url}
                          onClick={() =>
                            track("policy_explorer_clicked", {
                              slug: policy.slug,
                              contract: contract.name,
                              chain: chain.name
                            })}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[12.5px] text-fg-2 no-underline shadow-hairline transition-colors hover:text-fg-1"
                        >
                          {chain.name}
                          <Icon icon={ArrowUpRightIcon} size={11} />
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}
          </div>
        </article>

        {policy.more.length > 0 && (
          <aside
            aria-labelledby="more-policies"
            className="mx-auto mt-28 grid max-w-6xl gap-8 border-t border-line-1 pt-14"
          >
            <h2 id="more-policies" className="m-0 text-[22px] font-medium tracking-[-0.03em] text-fg-1">
              {MORE_HEADINGS[policy.kind]}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {policy.more.map((other) => (
                <Link
                  key={other.url}
                  to={other.url}
                  className="grid content-start gap-2 rounded-2xl p-5 no-underline shadow-hairline"
                >
                  <span className="flex flex-wrap items-baseline gap-x-2.5">
                    <span className="text-[16px] font-medium tracking-[-0.02em] text-fg-1">{other.name}</span>
                  </span>
                  <span className="text-[14px] leading-relaxed text-fg-2">{other.summary}</span>
                </Link>
              ))}
            </div>
          </aside>
        )}
      </main>
      <Footer />
    </>
  )
}
