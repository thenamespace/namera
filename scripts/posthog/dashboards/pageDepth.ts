/*
 * Time on page and scroll depth, from the `$prev_pageview_*` properties posthog-js puts on the next `$pageview` or
 * `$pageleave`. Values are fractions (0 to 1), one row per page view after grouping on `$prev_pageview_id`; "seen" is
 * how much of the content entered the viewport.
 */
import type { Query } from "../query.ts"
import { sql, WEB_EVENTS } from "../query.ts"

/** Per page: content seen, scroll, share reaching the end, and seconds on page; `pathLike` narrows the pages. */
export const pageDepthSql = (pathLike?: string): Query =>
  sql(`
    SELECT pathname,
      count() AS measured_views,
      round(avg(max_content) * 100, 1) AS avg_seen_pct,
      round(avg(max_scroll) * 100, 1) AS avg_scroll_pct,
      round(countIf(max_content >= 0.9) / count() * 100, 1) AS reached_end_pct,
      round(median(duration_s), 1) AS median_seconds,
      round(avg(duration_s), 1) AS avg_seconds
    FROM (
      SELECT properties.$prev_pageview_id AS pageview_id,
        any(properties.$prev_pageview_pathname) AS pathname,
        max(toFloat(properties.$prev_pageview_max_scroll_percentage)) AS max_scroll,
        max(toFloat(properties.$prev_pageview_max_content_percentage)) AS max_content,
        max(toFloat(properties.$prev_pageview_duration)) AS duration_s
      FROM events
      WHERE event IN ('$pageview', '$pageleave')
        AND ${WEB_EVENTS}
        AND properties.$prev_pageview_pathname IS NOT NULL
        ${pathLike === undefined ? "" : `AND properties.$prev_pageview_pathname LIKE '${pathLike}'`}
        AND {filters}
      GROUP BY pageview_id
    )
    GROUP BY pathname
    ORDER BY measured_views DESC
    LIMIT 100
  `)

/** Page views in 25% buckets of content seen; `pathLike` narrows the pages. */
export const scrollBucketsSql = (pathLike?: string): Query =>
  sql(
    `
    SELECT multiIf(seen < 0.25, '0-24%', seen < 0.5, '25-49%', seen < 0.75, '50-74%', seen < 0.9, '75-89%', '90-100%')
        AS depth_bucket,
      count() AS pageviews
    FROM (
      SELECT properties.$prev_pageview_id AS pageview_id,
        max(toFloat(properties.$prev_pageview_max_content_percentage)) AS seen
      FROM events
      WHERE event IN ('$pageview', '$pageleave')
        AND ${WEB_EVENTS}
        AND properties.$prev_pageview_max_content_percentage IS NOT NULL
        ${pathLike === undefined ? "" : `AND properties.$prev_pageview_pathname LIKE '${pathLike}'`}
        AND {filters}
      GROUP BY pageview_id
    )
    GROUP BY depth_bucket
    ORDER BY depth_bucket
  `,
    { display: "ActionsBar" }
  )
