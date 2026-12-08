import type { DashboardDef } from "../dashboard.ts"
import { wide } from "../dashboard.ts"
import { by, ev, kpi, type SeriesNode, sql, trend, WEB_EVENTS } from "../query.ts"

const VITALS = ["LCP", "INP", "CLS", "FCP"] as const

const vitalP75 = (vital: (typeof VITALS)[number]): SeriesNode =>
  ev("$web_vitals", { label: `${vital} p75`, math: "p75", mathProperty: `$web_vitals_${vital}_value` })

export const quality: DashboardDef = {
  key: "quality",
  name: "Quality",
  description: "Web vitals, errors, broken links and frustrated clicks across namera.ai.",
  sections: [
    {
      key: "numbers",
      title: "Key numbers",
      subtitle: "Selected date range against the previous period.",
      insights: [
        {
          key: "kpi_exceptions",
          name: "Exceptions",
          description: "Uncaught exceptions and unhandled rejections in the browser.",
          query: kpi(ev("$exception"))
        },
        {
          key: "kpi_route_errors",
          name: "Route errors",
          description: "Pages that failed to render.",
          query: kpi(ev("route_error"))
        },
        {
          key: "kpi_not_found",
          name: "Page not found",
          description: "Requests for pages that don't exist.",
          query: kpi(ev("page_not_found"))
        },
        {
          key: "kpi_rage_clicks",
          name: "Rage clicks",
          description: "Rapid repeated clicks on one spot.",
          query: kpi(ev("$rageclick"))
        }
      ]
    },
    {
      key: "performance",
      title: "Web vitals",
      subtitle: "p75 in milliseconds (CLS unitless). Good: LCP under 2500, INP under 200, CLS under 0.1.",
      insights: [
        {
          key: "vitals_by_page_type",
          name: "Web vitals p75 by page type",
          description: "p75 LCP, INP, CLS and FCP by page type.",
          query: trend({ series: VITALS.map(vitalP75), breakdown: by.event("page_type"), display: "ActionsTable" })
        },
        {
          key: "vitals_trend",
          name: "Web vitals p75 per day",
          description: "p75 LCP and INP per day.",
          query: trend({ series: [vitalP75("LCP"), vitalP75("INP")] })
        }
      ]
    },
    {
      key: "errors",
      title: "Errors",
      subtitle: "Open Error tracking for stack traces.",
      insights: [
        {
          key: "exceptions_trend",
          name: "Exceptions per day",
          description: "Exceptions per day, by page type.",
          query: trend({ series: [ev("$exception")], breakdown: by.event("page_type"), display: "ActionsStackedBar" })
        },
        {
          key: "exception_messages",
          name: "Top exception messages",
          description: "The most frequent exception messages, with the sessions and pages they hit.",
          query: sql(`
            SELECT coalesce(
                nullIf(toString(properties.$exception_message), ''),
                JSONExtractString(toString(properties.$exception_list), 1, 'value')
              ) AS message,
              count() AS exceptions,
              count(DISTINCT $session_id) AS sessions,
              any(properties.$pathname) AS example_path
            FROM events
            WHERE event = '$exception' AND ${WEB_EVENTS} AND {filters}
            GROUP BY message
            ORDER BY exceptions DESC
            LIMIT 50
          `)
        },
        {
          key: "route_errors",
          name: "Route errors by path",
          description: "Pages that failed to render, by path and message.",
          query: trend({
            series: [ev("route_error")],
            breakdown: [by.event("path"), by.event("message")],
            display: "ActionsTable"
          })
        },
        {
          key: "not_found",
          name: "Page not found by path",
          description: "Missing pages by requested path and referring host: find broken inbound links.",
          query: trend({
            series: [ev("page_not_found")],
            breakdown: [by.event("path"), by.event("referrer_host")],
            display: "ActionsTable"
          })
        }
      ]
    },
    {
      key: "friction",
      title: "Friction",
      insights: [
        {
          key: "friction_by_path",
          name: "Rage and dead clicks by page",
          description: "Rage and dead clicks by path; open the heatmap or replays for the top ones.",
          query: trend({
            series: [ev("$rageclick", { label: "Rage clicks" }), ev("$dead_click", { label: "Dead clicks" })],
            breakdown: by.event("$pathname"),
            display: "ActionsTable"
          }),
          size: wide
        }
      ]
    }
  ]
}
