import type { DashboardDef } from "../dashboard.ts"
import { act, by, ev, funnel, hq, kpi, sql, trend, WEB_EVENTS, where } from "../query.ts"
import { pageDepthSql, scrollBucketsSql } from "./pageDepth.ts"

/** The home page's sections, top to bottom (data-section in apps/web/src/features/landing/sections). */
export const LANDING_SECTIONS = [
  "hero",
  "logos",
  "how-it-works",
  "integrate",
  "developer",
  "requests",
  "security",
  "built-with",
  "closing-cta"
] as const

const onHome = where.is("page_type", "home")

export const landing: DashboardDef = {
  key: "landing",
  name: "Landing page",
  description: "The namera.ai home page: how far visitors scroll, what they click, and where they get stuck.",
  sections: [
    {
      key: "numbers",
      title: "Key numbers",
      subtitle: "Selected date range against the previous period.",
      insights: [
        {
          key: "kpi_home_visitors",
          name: "Home page visitors",
          description: "Unique visitors on the home page.",
          query: kpi(act("landing_visit", { math: "dau" }))
        },
        {
          key: "kpi_get_started_rate",
          name: "Get started click rate",
          description: "Unique Get started clickers per 100 unique home page visitors.",
          query: kpi(act("get_started_click", { math: "dau" }), {
            extra: [act("landing_visit", { math: "dau" })],
            formula: "A / B * 100"
          })
        },
        {
          key: "kpi_install_copies",
          name: "Install command copies",
          description: "SDK install commands copied.",
          query: kpi(ev("install_command_copied"))
        },
        {
          key: "kpi_closing_reach",
          name: "Closing section reach",
          description: "Sessions that scrolled to the closing call to action.",
          query: kpi(ev("section_viewed", { math: "unique_session", where: [where.is("section_id", "closing-cta")] }))
        }
      ]
    },
    {
      key: "scroll",
      title: "Scroll and time on page",
      subtitle: "Open Heatmaps on namera.ai for click and scroll maps.",
      insights: [
        {
          key: "section_funnel",
          name: "Home section reach funnel",
          description: "Sessions reaching each home page section, in page order.",
          query: funnel({
            steps: LANDING_SECTIONS.map((section) =>
              ev("section_viewed", { label: section, where: [onHome, where.is("section_id", section)] })
            ),
            window: { value: 1, unit: "hour" }
          }),
          size: { w: 12, h: 7 }
        },
        {
          key: "section_reach",
          name: "Home section reach",
          description: "Unique sessions that saw each section, in page order.",
          query: sql(`
            SELECT ${hq.str("section_id")} AS section,
              min(${hq.num("section_index")}) AS position,
              count(DISTINCT $session_id) AS sessions_reached
            FROM events
            WHERE event = ${hq.event("section_viewed")} AND ${WEB_EVENTS} AND {filters}
            GROUP BY section
            ORDER BY position
          `),
          size: { w: 6, h: 6 }
        },
        {
          key: "home_scroll_buckets",
          name: "Home scroll depth distribution",
          description: "Home page views bucketed by how much of the page was seen.",
          query: scrollBucketsSql("/"),
          size: { w: 6, h: 6 }
        },
        {
          key: "page_depth",
          name: "Scroll depth and time on page",
          description: "Per page: content seen, scroll, share reaching the end, median and average seconds on page.",
          query: pageDepthSql(),
          size: { w: 12, h: 7 }
        }
      ]
    },
    {
      key: "clicks",
      title: "Calls to action and navigation",
      insights: [
        {
          key: "cta_leaderboard",
          name: "CTA leaderboard",
          description: "Calls to action clicked, by CTA and where on the page.",
          query: trend({
            series: [ev("cta_clicked", { label: "Clicks" }), ev("cta_clicked", { label: "Clickers", math: "dau" })],
            breakdown: [by.event("cta"), by.event("location")],
            display: "ActionsTable"
          })
        },
        {
          key: "nav_menus",
          name: "Header menus opened",
          description: "Header menu panels opened, by menu.",
          query: trend({ series: [ev("nav_menu_opened")], breakdown: by.event("menu"), display: "ActionsPie" }),
          size: { w: 3, h: 6 }
        },
        {
          key: "mobile_menu",
          name: "Mobile menu opens",
          description: "Mobile menu sheet opened, per day.",
          query: trend({ series: [ev("mobile_menu_opened")], display: "ActionsBar" }),
          size: { w: 3, h: 6 }
        },
        {
          key: "nav_links",
          name: "Navigation links clicked",
          description: "Header menu, mobile menu and footer links clicked, by label and location.",
          query: trend({
            series: [ev("nav_link_clicked")],
            breakdown: [by.event("label"), by.event("location")],
            display: "ActionsTable"
          })
        },
        {
          key: "outbound_links",
          name: "Outbound links clicked",
          description: "Links to other sites clicked, by host.",
          query: trend({ series: [ev("outbound_link_clicked")], breakdown: by.event("host"), display: "ActionsTable" })
        },
        {
          key: "social_links",
          name: "Social links clicked",
          description: "GitHub, X, Telegram and RSS links clicked.",
          query: trend({ series: [ev("social_link_clicked")], breakdown: by.event("site"), display: "ActionsBarValue" })
        },
        {
          key: "copies",
          name: "Setup prompt and install copies",
          description: "Setup prompt and install command copies per day.",
          query: trend({
            series: [
              ev("setup_prompt_copied", { label: "Setup prompt" }),
              ev("install_command_copied", { label: "Install command" })
            ],
            display: "ActionsBar"
          }),
          size: { w: 8, h: 5 }
        }
      ]
    },
    {
      key: "friction",
      title: "Friction",
      insights: [
        {
          key: "home_friction",
          name: "Home rage and dead clicks",
          description: "Rage and dead clicks on the home page per day; open the heatmap to see where.",
          query: trend({
            series: [
              ev("$rageclick", { label: "Rage clicks", where: [onHome] }),
              ev("$dead_click", { label: "Dead clicks", where: [onHome] })
            ]
          }),
          size: { w: 12, h: 5 }
        }
      ]
    }
  ]
}
