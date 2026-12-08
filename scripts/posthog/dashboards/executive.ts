import type { DashboardDef } from "../dashboard.ts"
import { act, by, ev, funnel, kpi, trend, where } from "../query.ts"

export const executive: DashboardDef = {
  key: "executive",
  name: "Executive overview",
  description:
    "namera.ai at a glance: reach, the path from the landing page to the docs, conversions and agent reads. " +
    "Counters compare with the previous period.",
  pinned: true,
  sections: [
    {
      key: "numbers",
      title: "Key numbers",
      subtitle: "Selected date range against the previous period.",
      insights: [
        {
          key: "kpi_visitors",
          name: "Visitors",
          description: "Unique visitors on namera.ai.",
          query: kpi(ev("$pageview", { math: "dau" }))
        },
        {
          key: "kpi_pageviews",
          name: "Pageviews",
          description: "Page views on namera.ai.",
          query: kpi(ev("$pageview"))
        },
        {
          key: "kpi_get_started",
          name: "Get started clicks",
          description: "Get started calls to action clicked, anywhere on the site.",
          query: kpi(act("get_started_click"))
        },
        {
          key: "kpi_setup_prompt",
          name: "Setup prompt copies",
          description: "Agent setup prompts copied.",
          query: kpi(act("setup_prompt_copy"))
        },
        {
          key: "kpi_docs_visitors",
          name: "Docs visitors",
          description: "Unique visitors who opened a docs page.",
          query: kpi(act("docs_visit", { math: "dau" }))
        },
        {
          key: "kpi_docs_engaged",
          name: "Docs engaged readers",
          description: "Unique readers who copied a docs prompt, a page as Markdown or a code block.",
          query: kpi(act("docs_engaged", { math: "dau" }))
        },
        {
          key: "kpi_agent_reads",
          name: "Agent reads",
          description: "llms.txt, llms-full.txt and docs Markdown fetched by agents and tools.",
          query: kpi(act("agent_read"))
        },
        {
          key: "kpi_helpful",
          name: "Docs helpful %",
          description: "Share of 'Was this page helpful?' answers that were yes.",
          query: kpi(ev("docs_feedback_submitted", { where: [where.is("is_helpful", true)] }), {
            extra: [ev("docs_feedback_submitted")],
            formula: "A / B * 100"
          })
        }
      ]
    },
    {
      key: "conversion",
      title: "Landing to docs",
      subtitle: "Visitors from the home page through the sections, Get started, the docs and a copy.",
      insights: [
        {
          key: "conversion_funnel",
          name: "Landing to docs engagement funnel",
          description:
            "Home page view, scrolled past the hero, Get started clicked, a docs page opened, then a copy in the docs.",
          query: funnel({
            steps: [
              act("landing_visit", { label: "Home page" }),
              ev("section_viewed", {
                label: "Scrolled past the hero",
                where: [where.event("section_id", "is_not", "hero")]
              }),
              act("get_started_click", { label: "Get started" }),
              ev("docs_page_viewed", { label: "Docs page" }),
              act("docs_engaged", { label: "Copied from the docs" })
            ],
            window: { value: 1, unit: "day" }
          }),
          size: { w: 8, h: 6 }
        },
        {
          key: "conversions_daily",
          name: "Conversions per day",
          description: "Get started clicks, setup prompt, install command and docs prompt copies.",
          query: trend({ series: [act("conversion", { label: "Conversions" })], display: "ActionsBar" }),
          size: { w: 4, h: 6 }
        }
      ]
    },
    {
      key: "traffic",
      title: "Traffic",
      insights: [
        {
          key: "traffic_trend",
          name: "Visitors and pageviews per day",
          description: "Unique visitors and page views per day.",
          query: trend({
            series: [
              ev("$pageview", { label: "Visitors", math: "dau" }),
              ev("$pageview", { label: "Pageviews" })
            ]
          }),
          size: { w: 8, h: 5 }
        },
        {
          key: "top_channels",
          name: "Top channels",
          description: "Unique visitors by session channel (Direct, Organic search, Social, Referral, AI, and so on).",
          query: trend({
            series: [ev("$pageview", { math: "dau" })],
            breakdown: by.session("$channel_type"),
            display: "ActionsPie"
          }),
          size: { w: 4, h: 5 }
        }
      ]
    }
  ]
}
