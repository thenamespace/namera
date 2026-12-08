import type { DashboardDef } from "../dashboard.ts"
import { by, ev, funnel, kpi, trend, where } from "../query.ts"

const DEPTHS = [25, 50, 75, 100] as const

export const content: DashboardDef = {
  key: "content",
  name: "Content",
  description: "The blog, the policy registry and the ecosystem: what gets opened, read, filtered and clicked.",
  sections: [
    {
      key: "numbers",
      title: "Key numbers",
      subtitle: "Selected date range against the previous period.",
      insights: [
        {
          key: "kpi_blog_views",
          name: "Blog posts opened",
          description: "Blog posts opened.",
          query: kpi(ev("blog_post_viewed"))
        },
        {
          key: "kpi_blog_reads",
          name: "Blog posts read",
          description: "Posts read to the end after at least 40% of their reading time.",
          query: kpi(ev("blog_post_read"))
        },
        {
          key: "kpi_policy_views",
          name: "Policy pages opened",
          description: "Policy pages opened.",
          query: kpi(ev("policy_viewed"))
        },
        {
          key: "kpi_ecosystem_views",
          name: "Case studies opened",
          description: "Ecosystem case studies opened.",
          query: kpi(ev("ecosystem_project_viewed"))
        }
      ]
    },
    {
      key: "blog",
      title: "Blog",
      insights: [
        {
          key: "blog_posts",
          name: "Blog posts by views and reads",
          description: "Posts opened, unique readers and posts read, by slug.",
          query: trend({
            series: [
              ev("blog_post_viewed", { label: "Opened" }),
              ev("blog_post_viewed", { label: "Readers", math: "dau" }),
              ev("blog_post_read", { label: "Read" })
            ],
            breakdown: by.event("slug"),
            display: "ActionsTable"
          })
        },
        {
          key: "blog_read_depth",
          name: "Blog read depth funnel",
          description: "Readers reaching 25, 50, 75 and 100% of a post, then counted as having read it.",
          query: funnel({
            steps: [
              ev("blog_post_viewed", { label: "Opened" }),
              ...DEPTHS.map((percent) =>
                ev("blog_read_depth_reached", { label: `${percent}%`, where: [where.is("percent", percent)] })
              ),
              ev("blog_post_read", { label: "Read" })
            ],
            window: { value: 1, unit: "hour" }
          })
        },
        {
          key: "blog_categories",
          name: "Blog category filters",
          description: "Blog category filters picked.",
          query: trend({
            series: [ev("blog_category_selected")],
            breakdown: by.event("category"),
            display: "ActionsPie"
          })
        },
        {
          key: "blog_subscribe",
          name: "Blog subscribe clicks",
          description: "Subscribe (RSS) clicks and blog searches opened per week.",
          query: trend({
            series: [
              ev("blog_subscribe_clicked", { label: "Subscribe" }),
              ev("blog_search_opened", { label: "Search opened" })
            ],
            interval: "week",
            dateFrom: "-90d",
            display: "ActionsBar"
          }),
          size: { w: 8, h: 5 }
        }
      ]
    },
    {
      key: "policies",
      title: "Policy registry",
      insights: [
        {
          key: "policy_pages",
          name: "Policy pages by views",
          description: "Policy pages opened and unique visitors, by slug and kind.",
          query: trend({
            series: [ev("policy_viewed", { label: "Opened" }), ev("policy_viewed", { label: "Visitors", math: "dau" })],
            breakdown: [by.event("slug"), by.event("kind")],
            display: "ActionsTable"
          })
        },
        {
          key: "policy_addresses",
          name: "Policy addresses copied",
          description: "Policy contract addresses copied, by policy and contract.",
          query: trend({
            series: [ev("policy_address_copied")],
            breakdown: [by.event("slug"), by.event("contract")],
            display: "ActionsTable"
          })
        },
        {
          key: "policy_filters",
          name: "Policy kind filters",
          description: "Policy kind filters picked.",
          query: trend({ series: [ev("policies_filter_selected")], breakdown: by.event("kind"), display: "ActionsPie" })
        },
        {
          key: "policy_explorers",
          name: "Explorer clicks by chain",
          description: "Policy contracts opened on a block explorer, by chain.",
          query: trend({
            series: [ev("policy_explorer_clicked")],
            breakdown: by.event("chain"),
            display: "ActionsBarValue"
          })
        },
        {
          key: "policy_search",
          name: "Policy searches opened",
          description: "The policy search opened, per week.",
          query: trend({
            series: [ev("policies_search_opened")],
            interval: "week",
            dateFrom: "-90d",
            display: "ActionsBar"
          }),
          size: { w: 4, h: 5 }
        }
      ]
    },
    {
      key: "ecosystem",
      title: "Ecosystem",
      insights: [
        {
          key: "ecosystem_projects",
          name: "Case studies by views",
          description: "Case studies opened and unique visitors, by slug and category.",
          query: trend({
            series: [
              ev("ecosystem_project_viewed", { label: "Opened" }),
              ev("ecosystem_project_viewed", { label: "Visitors", math: "dau" })
            ],
            breakdown: [by.event("slug"), by.event("category")],
            display: "ActionsTable"
          })
        },
        {
          key: "ecosystem_links",
          name: "Case study links clicked",
          description: "Case study site, GitHub, demo and X links clicked, by project and link.",
          query: trend({
            series: [ev("ecosystem_project_link_clicked")],
            breakdown: [by.event("slug"), by.event("link")],
            display: "ActionsTable"
          })
        },
        {
          key: "ecosystem_link_kinds",
          name: "Case study links by kind",
          description: "Which case study links get clicked: site, GitHub, demo or X.",
          query: trend({
            series: [ev("ecosystem_project_link_clicked")],
            breakdown: by.event("link"),
            display: "ActionsPie"
          })
        },
        {
          key: "ecosystem_filters",
          name: "Ecosystem category filters",
          description: "Ecosystem category filters picked.",
          query: trend({
            series: [ev("ecosystem_filter_selected")],
            breakdown: by.event("category"),
            display: "ActionsPie"
          })
        },
        {
          key: "ecosystem_search",
          name: "Ecosystem searches opened",
          description: "The ecosystem search opened, per week.",
          query: trend({
            series: [ev("ecosystem_search_opened")],
            interval: "week",
            dateFrom: "-90d",
            display: "ActionsBar"
          }),
          size: { w: 4, h: 5 }
        }
      ]
    }
  ]
}
