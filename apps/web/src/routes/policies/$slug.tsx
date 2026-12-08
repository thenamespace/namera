import { CopyButton } from "@namera-ai/ui/code/copy-button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { ArrowUpRightIcon } from "@namera-ai/ui/icons/set"
import { createFileRoute, Link, notFound } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import type { ReactNode } from "react"
import { Footer } from "../../features/shell/footer.tsx"
import { policyContent } from "../../lib/content.tsx"
import { policyContract } from "../../lib/policy-contracts.ts"
import { seo } from "../../lib/seo.ts"
import { absoluteUrl, site } from "../../lib/site.ts"
import { policySource } from "../../lib/source.ts"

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
    const { name, summary, builder, kind, source, since, guide, contracts, author } = page.data
    const more = policySource.getPages()
      .filter((other) => other.url !== page.url && other.data.kind === kind)
      .map((other) => ({
        url: other.url,
        name: other.data.name,
        builder: other.data.builder,
        summary: other.data.summary
      }))
    return {
      path: page.path,
      url: page.url,
      name,
      summary,
      builder,
      kind,
      source,
      since,
      guide,
      author,
      contracts: contracts.flatMap((contract) => policyContract(contract) ?? []),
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
      title: `${policy.name} (${policy.builder})`,
      description: policy.summary,
      path: policy.url,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: absoluteUrl("/") },
          { "@type": "ListItem", position: 2, name: "Policies", item: absoluteUrl("/policies") },
          { "@type": "ListItem", position: 3, name: policy.name, item: absoluteUrl(policy.url) }
        ]
      }
    }),
  component: PolicyPage
})

function Fact({ label, children }: { readonly label: string; readonly children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <dt className="text-[12.5px] text-fg-3">{label}</dt>
      <dd className="m-0 text-[14px] text-fg-1">{children}</dd>
    </div>
  )
}

function PolicyPage() {
  const policy = Route.useLoaderData()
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
          <header className="grid max-w-[46rem] gap-5">
            <p className="m-0 text-[15px] text-fg-3">{KIND_LABELS[policy.kind]}</p>
            <h1 className="m-0 bg-[linear-gradient(to_right_bottom,#fff_30%,rgb(255_255_255/0.55))] bg-clip-text pb-[0.08em] font-display text-[clamp(40px,5.4vw,68px)] leading-[1.04] font-normal tracking-[-0.012em] text-balance text-transparent">
              {policy.name}
            </h1>
            <p className="m-0 text-[17px] leading-relaxed text-pretty text-fg-2">{policy.summary}</p>
            <code className="justify-self-start rounded-lg bg-ink-1 px-3 py-1.5 font-mono text-[13.5px] text-fg-1 shadow-hairline">
              {policy.builder}
            </code>
          </header>

          <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="min-w-0">{policyContent.useContent(policy.path)}</div>

            <aside aria-label="Facts" className="lg:sticky lg:top-24 lg:self-start">
              <dl className="m-0 grid gap-6 rounded-2xl p-5 shadow-hairline">
                <Fact label="Builder">
                  <code className="font-mono text-[13px]">{policy.builder}</code>
                </Fact>
                <Fact label="Kind">{KIND_LABELS[policy.kind]}</Fact>
                <Fact label="Source">
                  {policy.source === "official"
                    ? "Official"
                    : `Community${policy.author ? `, ${policy.author.name}` : ""}`}
                </Fact>
                <Fact label="Since">SDK {policy.since}</Fact>
                {policy.guide !== undefined && (
                  <Fact label="Guide">
                    <a
                      href={policy.guide}
                      className="text-fg-1 underline decoration-line-3 underline-offset-4 hover:decoration-fg-2"
                    >
                      Read the walkthrough
                    </a>
                  </Fact>
                )}
                {policy.contracts.map((contract) => (
                  <Fact key={contract.name} label="Enforced by">
                    <span className="grid gap-2">
                      <span className="flex items-center justify-between gap-2">
                        <code className="font-mono text-[13px]">{contract.name}</code>
                        <CopyButton value={contract.address} label={`Copy the ${contract.name} address`} />
                      </span>
                      <code className="font-mono text-[11.5px] break-all text-fg-3">{contract.address}</code>
                      <span className="flex flex-wrap gap-1.5">
                        {contract.chains.map((chain) => (
                          <a
                            key={chain.name}
                            href={chain.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] text-fg-2 no-underline shadow-hairline transition-colors hover:text-fg-1"
                          >
                            {chain.name}
                            <Icon icon={ArrowUpRightIcon} size={11} />
                          </a>
                        ))}
                      </span>
                    </span>
                  </Fact>
                ))}
              </dl>
            </aside>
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
                  className="grid content-start gap-2 rounded-2xl p-5 no-underline shadow-hairline transition-shadow hover:shadow-[inset_0_0_0_1px_var(--line-3)]"
                >
                  <span className="flex flex-wrap items-baseline gap-x-2.5">
                    <span className="text-[16px] font-medium tracking-[-0.02em] text-fg-1">{other.name}</span>
                    <code className="font-mono text-[12px] text-fg-3">{other.builder}</code>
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
