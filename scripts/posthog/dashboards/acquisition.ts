import type { DashboardDef } from "../dashboard.ts"
import { wide } from "../dashboard.ts"
import { act, by, ev, funnel, kpi, sql, trend, where } from "../query.ts"

const visitors = (label?: string) => ev("$pageview", { label, math: "dau" })

export const acquisition: DashboardDef = {
  key: "acquisition",
  name: "Acquisition and attribution",
  description: "Where visitors come from (channel, referrer, UTM, ref and via links) and which sources convert.",
  sections: [
    {
      key: "numbers",
      title: "Key numbers",
      subtitle: "Selected date range against the previous period.",
      insights: [
        {
          key: "kpi_new_visitors",
          name: "New visitors",
          description: "Visitors seen for the first time.",
          query: kpi(ev("$pageview", { math: "first_time_for_user" }))
        },
        {
          key: "kpi_campaign_visitors",
          name: "Campaign visitors",
          description: "Unique visitors arriving with a UTM source.",
          query: kpi(ev("$pageview", { math: "dau", where: [where.event("utm_source", "is_set")] }))
        },
        {
          key: "kpi_referred_visitors",
          name: "Referred visitors",
          description: "Unique visitors arriving from another site.",
          query: kpi(ev("$pageview", { math: "dau", where: [where.event("$referring_domain", "is_not", "$direct")] }))
        },
        {
          key: "kpi_ref_visitors",
          name: "ref and via visitors",
          description: "Unique visitors arriving on one of our own ?ref= or ?via= links.",
          query: kpi(ev("$pageview", {
            math: "dau",
            where: [where.hogql("properties.ref IS NOT NULL OR properties.via IS NOT NULL")]
          }))
        }
      ]
    },
    {
      key: "channels",
      title: "Channels",
      insights: [
        {
          key: "channels_weekly",
          name: "Visitors by channel",
          description: "Unique visitors per week by session channel.",
          query: trend({
            series: [visitors()],
            breakdown: by.session("$channel_type"),
            display: "ActionsAreaGraph",
            interval: "week",
            dateFrom: "-90d"
          }),
          size: { w: 8, h: 6 }
        },
        {
          key: "channel_quality",
          name: "Channel quality",
          description: "Sessions, bounce rate, median duration and pages per session by channel (last 30 days).",
          query: sql(`
            SELECT $channel_type AS channel, count() AS sessions,
              round(countIf($is_bounce) / count() * 100, 1) AS bounce_pct,
              round(median($session_duration), 0) AS median_session_s,
              round(avg($pageview_count), 2) AS avg_pages
            FROM sessions
            WHERE domain($entry_current_url) IN ('namera.ai', 'www.namera.ai')
              AND $start_timestamp >= now() - INTERVAL 30 DAY
            GROUP BY channel
            ORDER BY sessions DESC
          `),
          size: { w: 4, h: 6 }
        },
        {
          key: "entry_pages",
          name: "Entry pages",
          description: "Sessions, bounce rate and duration by the page a session started on (last 30 days).",
          query: sql(`
            SELECT $entry_pathname AS entry_page, count() AS sessions,
              round(countIf($is_bounce) / count() * 100, 1) AS bounce_pct,
              round(median($session_duration), 0) AS median_session_s
            FROM sessions
            WHERE domain($entry_current_url) IN ('namera.ai', 'www.namera.ai')
              AND $start_timestamp >= now() - INTERVAL 30 DAY
            GROUP BY entry_page
            ORDER BY sessions DESC
            LIMIT 50
          `)
        },
        {
          key: "referring_domains",
          name: "Referring domains",
          description: "Unique visitors by referring domain.",
          query: trend({ series: [visitors()], breakdown: by.event("$referring_domain"), display: "ActionsTable" })
        }
      ]
    },
    {
      key: "campaigns",
      title: "Campaigns and links",
      insights: [
        {
          key: "utm_campaigns",
          name: "UTM source, medium and campaign",
          description: "Unique visitors by UTM source, medium and campaign.",
          query: trend({
            series: [ev("$pageview", { math: "dau", where: [where.event("utm_source", "is_set")] })],
            breakdown: [by.event("utm_source"), by.event("utm_medium"), by.event("utm_campaign")],
            display: "ActionsTable"
          })
        },
        {
          key: "utm_content",
          name: "UTM content and term",
          description: "Unique visitors by UTM content and term.",
          query: trend({
            series: [ev("$pageview", { math: "dau", where: [where.event("utm_source", "is_set")] })],
            breakdown: [by.event("utm_content"), by.event("utm_term")],
            display: "ActionsTable"
          })
        },
        {
          key: "ref_via",
          name: "ref and via links",
          description: "Unique visitors by our own ?ref= and ?via= parameters.",
          query: trend({
            series: [ev("$pageview", {
              math: "dau",
              where: [where.hogql("properties.ref IS NOT NULL OR properties.via IS NOT NULL")]
            })],
            breakdown: [by.event("ref"), by.event("via")],
            display: "ActionsTable"
          })
        }
      ]
    },
    {
      key: "conversion",
      title: "Source to conversion",
      subtitle: "Conversion: Get started, setup prompt, install command or docs prompt.",
      insights: [
        {
          key: "utm_conversion",
          name: "First-touch UTM source to conversion",
          description:
            "Visit to conversion within 30 days by the UTM source of the first step. Uses the event's utm_source: " +
            "the site creates person profiles only for identified visitors, so $initial_utm_source is mostly empty.",
          query: funnel({
            steps: [ev("$pageview"), act("conversion")],
            breakdown: by.event("utm_source"),
            window: { value: 30, unit: "day" }
          })
        },
        {
          key: "channel_conversion",
          name: "Channel to conversion",
          description: "Visit to conversion within 7 days by session channel.",
          query: funnel({
            steps: [ev("$pageview"), act("conversion")],
            breakdown: by.session("$channel_type"),
            window: { value: 7, unit: "day" }
          })
        }
      ]
    },
    {
      key: "audience",
      title: "Audience",
      insights: [
        {
          key: "countries",
          name: "Visitors by country",
          description: "Unique visitors by country.",
          query: trend({ series: [visitors()], breakdown: by.event("$geoip_country_code"), display: "WorldMap" }),
          size: wide
        },
        {
          key: "devices",
          name: "Devices",
          description: "Unique visitors by device type.",
          query: trend({ series: [visitors()], breakdown: by.event("$device_type"), display: "ActionsPie" })
        },
        {
          key: "browsers",
          name: "Browsers",
          description: "Unique visitors by browser.",
          query: trend({ series: [visitors()], breakdown: by.event("$browser"), display: "ActionsPie" })
        },
        {
          key: "viewports",
          name: "Viewports",
          description: "Unique visitors by viewport: phone, tablet or desktop.",
          query: trend({ series: [visitors()], breakdown: by.event("viewport"), display: "ActionsPie" })
        },
        {
          key: "new_vs_returning",
          name: "New and returning visitors",
          description: "Unique visitors per week, and how many of them were new.",
          query: trend({
            series: [visitors("All visitors"), ev("$pageview", { label: "New visitors", math: "first_time_for_user" })],
            interval: "week",
            dateFrom: "-90d"
          }),
          size: wide
        }
      ]
    }
  ]
}
