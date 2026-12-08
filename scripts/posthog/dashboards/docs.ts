import type { DashboardDef } from "../dashboard.ts"
import { wide } from "../dashboard.ts"
import { by, ev, funnel, hq, kpi, paths, retention, sql, trend, WEB_EVENTS, where } from "../query.ts"
import { pageDepthSql } from "./pageDepth.ts"

const helpful = where.is("is_helpful", true)

export const docs: DashboardDef = {
  key: "docs",
  name: "Docs",
  description: "The docs: what gets read, searched and copied, whether pages help, and how readers move and return.",
  sections: [
    {
      key: "numbers",
      title: "Key numbers",
      subtitle: "Selected date range against the previous period.",
      insights: [
        {
          key: "kpi_docs_readers",
          name: "Docs readers",
          description: "Unique visitors who opened a docs page.",
          query: kpi(ev("docs_page_viewed", { math: "dau" }))
        },
        {
          key: "kpi_docs_pages",
          name: "Docs pages opened",
          description: "Docs pages opened.",
          query: kpi(ev("docs_page_viewed"))
        },
        {
          key: "kpi_docs_searches",
          name: "Docs searches",
          description: "Docs searches that settled on a query.",
          query: kpi(ev("docs_search_performed"))
        },
        {
          key: "kpi_docs_code_copies",
          name: "Code blocks copied",
          description: "Code blocks copied from the docs.",
          query: kpi(ev("docs_code_copied"))
        }
      ]
    },
    {
      key: "reading",
      title: "Reading",
      insights: [
        {
          key: "docs_views_trend",
          name: "Docs pages opened per day",
          description: "Docs pages opened and unique readers per day.",
          query: trend({
            series: [
              ev("docs_page_viewed", { label: "Pages opened" }),
              ev("docs_page_viewed", { label: "Readers", math: "dau" })
            ]
          }),
          size: { w: 8, h: 5 }
        },
        {
          key: "reference_share",
          name: "Reference and guides",
          description: "Docs pages opened: API reference against guides.",
          query: trend({
            series: [ev("docs_page_viewed")],
            breakdown: by.event("is_reference"),
            display: "ActionsPie"
          }),
          size: { w: 4, h: 5 }
        },
        {
          key: "docs_top_pages",
          name: "Top docs pages",
          description: "Docs pages opened and unique readers, by slug.",
          query: trend({
            series: [
              ev("docs_page_viewed", { label: "Opened" }),
              ev("docs_page_viewed", { label: "Readers", math: "dau" })
            ],
            breakdown: by.event("slug"),
            breakdownLimit: 50,
            display: "ActionsTable"
          })
        },
        {
          key: "docs_page_depth",
          name: "Docs scroll depth and time on page",
          description: "Per docs page: content seen, scroll, share reaching the end, and seconds on page.",
          query: pageDepthSql("/docs/%")
        }
      ]
    },
    {
      key: "search",
      title: "Search",
      subtitle: "Results aren't recorded, so zero-result searches can't be told apart.",
      insights: [
        {
          key: "search_volume",
          name: "Docs search volume",
          description: "Docs search opened, queries settled and results opened per day.",
          query: trend({
            series: [
              ev("docs_search_opened", { label: "Opened" }),
              ev("docs_search_performed", { label: "Searched" }),
              ev("docs_search_result_clicked", { label: "Result opened" })
            ]
          })
        },
        {
          key: "search_to_result",
          name: "Docs search to result",
          description: "Share of searches followed by an opened result within 10 minutes.",
          query: funnel({
            steps: [ev("docs_search_performed"), ev("docs_search_result_clicked")],
            window: { value: 10, unit: "minute" }
          })
        },
        {
          key: "top_queries",
          name: "Top docs search queries",
          description: "The most searched docs queries and how many sessions searched them.",
          query: sql(`
            SELECT lower(trim(${hq.str("query")})) AS search_query,
              count() AS searches,
              count(DISTINCT $session_id) AS sessions
            FROM events
            WHERE event = ${hq.event("docs_search_performed")} AND ${WEB_EVENTS} AND {filters}
            GROUP BY search_query
            ORDER BY searches DESC
            LIMIT 100
          `),
          size: wide
        }
      ]
    },
    {
      key: "feedback",
      title: "Feedback",
      insights: [
        {
          key: "helpful_by_slug",
          name: "Docs helpful % by page",
          description: "Answers to 'Was this page helpful?' and the share that were yes, by page.",
          query: sql(`
            SELECT ${hq.str("slug")} AS page,
              count() AS answers,
              countIf(${hq.isTrue("is_helpful")}) AS helpful,
              round(countIf(${hq.isTrue("is_helpful")}) / count() * 100, 1) AS helpful_pct
            FROM events
            WHERE event = ${hq.event("docs_feedback_submitted")} AND ${WEB_EVENTS} AND {filters}
            GROUP BY page
            ORDER BY answers DESC
            LIMIT 100
          `)
        },
        {
          key: "feedback_reasons",
          name: "What was wrong",
          description: "Reasons picked after answering no.",
          query: trend({
            series: [ev("docs_feedback_reason_selected")],
            breakdown: by.event("reason"),
            display: "ActionsPie"
          }),
          size: { w: 6, h: 6 }
        },
        {
          key: "feedback_trend",
          name: "Docs feedback per week",
          description: "Helpful and unhelpful answers per week.",
          query: trend({
            series: [
              ev("docs_feedback_submitted", { label: "Helpful", where: [helpful] }),
              ev("docs_feedback_submitted", { label: "Not helpful", where: [where.is("is_helpful", false)] })
            ],
            interval: "week",
            dateFrom: "-90d",
            display: "ActionsStackedBar"
          }),
          size: wide
        }
      ]
    },
    {
      key: "copies",
      title: "Copies and navigation",
      insights: [
        {
          key: "copies_by_slug",
          name: "Docs copies by page",
          description: "Prompts, Markdown and code blocks copied, by page.",
          query: trend({
            series: [
              ev("docs_prompt_copied", { label: "Prompt" }),
              ev("docs_markdown_copied", { label: "Markdown" }),
              ev("docs_code_copied", { label: "Code" })
            ],
            breakdown: by.event("slug"),
            breakdownLimit: 50,
            display: "ActionsTable"
          })
        },
        {
          key: "code_languages",
          name: "Code copied by language",
          description: "Code blocks copied, by language.",
          query: trend({ series: [ev("docs_code_copied")], breakdown: by.event("language"), display: "ActionsPie" }),
          size: { w: 6, h: 6 }
        },
        {
          key: "toc_clicks",
          name: "Table of contents clicks",
          description: "Table of contents headings clicked, by page and heading.",
          query: trend({
            series: [ev("docs_toc_clicked")],
            breakdown: [by.event("slug"), by.event("heading")],
            display: "ActionsTable"
          }),
          size: wide
        },
        {
          key: "quickstart_paths",
          name: "Paths from the quickstart",
          description: "Where readers go after the SDK quickstart (paths match full page URLs).",
          query: paths({ startPoint: "https://namera.ai/docs/sdk/quickstart", stepLimit: 5 })
        },
        {
          key: "docs_retention",
          name: "Docs reader retention",
          description: "Readers who opened a docs page, and the share opening one again in later weeks.",
          query: retention({ start: ev("docs_page_viewed"), returning: ev("docs_page_viewed") })
        }
      ]
    }
  ]
}
