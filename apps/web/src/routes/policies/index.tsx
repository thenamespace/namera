import { Icon } from "@namera-ai/ui/icons/icon"
import { SearchIcon } from "@namera-ai/ui/icons/set"
import { cn } from "@namera-ai/ui/lib/cn"
import { createFileRoute, Link } from "@tanstack/react-router"
import { createServerFn } from "@tanstack/react-start"
import { lazy, Suspense, useCallback, useEffect, useState } from "react"
import { Footer } from "../../features/shell/footer.tsx"
import { track } from "../../lib/analytics/client.ts"
import { seo } from "../../lib/seo.ts"
import { absoluteUrl } from "../../lib/site.ts"
import { policySource } from "../../lib/source.ts"
import { breadcrumbs, graph, websiteId } from "../../lib/structured-data.ts"
import { type PolicyKind, policyKinds } from "../../lib/taxonomy.ts"

const ContentSearch = lazy(() =>
  import("../../features/content/content-search.tsx").then((m) => ({ default: m.ContentSearch }))
)

/** The order policies read best in: the ones most sessions need first, the broad and unsafe ones last. */
const ORDER = [
  "Policy.function",
  "Policy.erc20Transfer",
  "Policy.erc20Approve",
  "Policy.nativeTransfer",
  "Policy.call",
  "Policy.anyCall",
  "Policy.spend",
  "Policy.value",
  "Policy.rateLimit",
  "Policy.gas",
  "Policy.approvals"
]
const rank = (builder: string) => (ORDER.includes(builder) ? ORDER.indexOf(builder) : ORDER.length)

const listPolicies = createServerFn({ method: "GET" }).handler(() =>
  policySource.getPages()
    .map((page) => ({
      url: page.url,
      name: page.data.name,
      builder: page.data.builder,
      kind: page.data.kind,
      source: page.data.source,
      summary: page.data.summary,
      cover: `/policies/${page.slugs.join("/")}.webp`
    }))
    .sort((a, b) => policyKinds.indexOf(a.kind) - policyKinds.indexOf(b.kind) || rank(a.builder) - rank(b.builder))
)

type Filter = "all" | PolicyKind
const isFilter = (value: unknown): value is Filter => value === "all" || policyKinds.includes(value as PolicyKind)

export const Route = createFileRoute("/policies/")({
  validateSearch: (search: Record<string, unknown>): { kind?: Filter } =>
    isFilter(search["kind"]) ? { kind: search["kind"] } : {},
  loader: () => listPolicies(),
  head: () =>
    seo({
      title: "Policies",
      description:
        "Every rule a Namera session can enforce on chain: what an agent may call, how much it may spend, how often, and what it may sign.",
      path: "/policies",
      jsonLd: graph(
        {
          "@type": "CollectionPage",
          "@id": `${absoluteUrl("/policies")}#page`,
          name: "Namera policies",
          url: absoluteUrl("/policies"),
          isPartOf: { "@id": websiteId }
        },
        breadcrumbs([["Policies", "/policies"]])
      )
    }),
  component: PoliciesIndex
})

/** Each kind's filter label, and what it means for someone who has never set a policy. */
const KINDS: Record<Filter, { readonly label: string; readonly blurb: string }> = {
  all: { label: "All", blurb: "" },
  call: { label: "Calls", blurb: "What the agent may call. A session allows nothing until one of these allows it." },
  limit: { label: "Limits", blurb: "How much and how often: budgets that reset each period." },
  signing: { label: "Signing", blurb: "What the agent may sign for apps, such as a token permit." },
  execution: { label: "Execution", blurb: "Checks that run around every operation the agent sends." },
  custom: { label: "Custom", blurb: "Your own policy contract, for rules the others don't cover." }
}

type Policy = Awaited<ReturnType<typeof listPolicies>>[number]

function PoliciesIndex() {
  const policies = Route.useLoaderData()
  const { kind } = Route.useSearch()
  const [searching, setSearching] = useState(false)
  const [searchMounted, setSearchMounted] = useState(false)
  const openSearch = useCallback(() => {
    setSearchMounted(true)
    setSearching(true)
    track("policies_search_opened", {})
  }, [])
  // "/" opens the registry's search, as on the blog; ⌘K stays the site search.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (event.key !== "/" || target?.closest("input, textarea, [contenteditable]")) return
      event.preventDefault()
      openSearch()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openSearch])

  const filters: ReadonlyArray<Filter> = ["all", ...policyKinds.filter((k) => policies.some((p) => p.kind === k))]
  const active: Filter = kind !== undefined && filters.includes(kind) ? kind : "all"
  const shown = active === "all" ? policies : policies.filter((policy) => policy.kind === active)

  return (
    <>
      <main id="main" className="mx-auto w-full max-w-7xl px-5 pt-16 pb-28 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="grid gap-4">
            <h1 className="m-0 font-display text-[clamp(56px,7vw,96px)] leading-none tracking-[-0.01em] text-fg-1">
              Policies
            </h1>
            <p className="m-0 max-w-[58ch] text-[17px] leading-relaxed text-fg-2">
              The rules an agent works inside, enforced by your account on chain.
            </p>
          </div>
          <button
            type="button"
            onClick={openSearch}
            className="flex h-10 w-[min(260px,52vw)] cursor-pointer items-center gap-2.5 rounded-xl bg-ink-0 px-3 text-left text-[14px] text-fg-3 shadow-hairline transition-colors hover:text-fg-2 focus-visible:focus-ring"
          >
            <Icon icon={SearchIcon} size={15} />
            Search…
            <kbd className="ml-auto rounded-md bg-ink-2 px-1.5 font-sans text-[11px] text-fg-3">/</kbd>
          </button>
        </header>

        <nav aria-label="Kinds" className="mt-12 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <Link
              key={filter}
              to="/policies"
              search={filter === "all" ? {} : { kind: filter }}
              aria-current={filter === active ? "page" : undefined}
              onClick={() => track("policies_filter_selected", { kind: filter })}
              className={cn(
                "rounded-full px-4 py-1.5 text-[14px] no-underline transition-colors focus-visible:focus-ring",
                filter === active ? "bg-fg-1 text-ink-0" : "text-fg-2 shadow-hairline hover:text-fg-1"
              )}
            >
              {KINDS[filter].label}
            </Link>
          ))}
        </nav>

        {active !== "all" && <p className="mt-6 mb-0 max-w-[62ch] text-[15px] text-fg-3">{KINDS[active].blurb}</p>}

        <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((policy) => <PolicyCard key={policy.url} policy={policy} />)}
        </div>
      </main>
      <Footer />
      {searchMounted && (
        <Suspense fallback={null}>
          <ContentSearch
            open={searching}
            onOpenChange={setSearching}
            label="Search the policies"
            placeholder="Search policies…"
            entries={policies.map((policy) => ({
              url: policy.url,
              title: policy.name,
              meta: policy.builder,
              keywords: [policy.summary, KINDS[policy.kind].label]
            }))}
          />
        </Suspense>
      )}
    </>
  )
}

/** A policy as a card, like a blog post's: its cover (made in the blog cover generator), its name and what it does. */
function PolicyCard({ policy }: { readonly policy: Policy }) {
  return (
    <Link to={policy.url} className="group grid content-start gap-5 no-underline focus-visible:focus-ring">
      <span className="relative block overflow-hidden rounded-[20px] bg-ink-1 after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-hairline after:transition-shadow group-hover:after:shadow-[inset_0_0_0_1px_var(--line-3)]">
        <img
          src={policy.cover}
          alt=""
          width={1200}
          height={630}
          decoding="async"
          className="aspect-[1200/630] w-full object-cover transition-transform duration-700 ease-(--ease-glide) group-hover:scale-[1.015]"
        />
      </span>
      <div className="grid gap-2">
        <h2 className="m-0 text-[20px] leading-tight font-medium tracking-[-0.03em] text-fg-1">{policy.name}</h2>
        <p className="m-0 line-clamp-2 text-[15px] leading-relaxed text-fg-2">{policy.summary}</p>
      </div>
    </Link>
  )
}
