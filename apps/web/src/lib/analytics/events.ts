/*
 * The event catalogue: every event the site sends, its properties, and what it means. Names are snake_case
 * `object_verb` in the past tense; booleans start with `is_`; nothing personal is ever a property. Bump
 * `TAXONOMY_VERSION` when an event's meaning changes, so dashboards can compare like with like.
 *
 * This file is plain data: the PostHog provisioning command (`pnpm posthog:apply`) reads it to describe each event in
 * PostHog and to check the dashboards' queries.
 */

export const TAXONOMY_VERSION = 1

/** Where on the page a click came from. */
export type Location =
  | "header"
  | "header_menu"
  | "mobile_menu"
  | "hero"
  | "section"
  | "footer"
  | "docs"
  | "docs_sidebar"
  | "blog"
  | "policies"
  | "ecosystem"
  | "not_found"

/** The kind of page an event happened on, set on every event (see page-context.ts). */
export type PageType =
  | "home"
  | "docs"
  | "docs_reference"
  | "blog_index"
  | "blog_post"
  | "policies_index"
  | "policy"
  | "ecosystem_index"
  | "ecosystem_project"
  | "other"

export type SocialSite = "github" | "x" | "telegram" | "rss"

/** What an agent read as Markdown (server-side). */
export type AgentContent = "llms" | "llms_full" | "markdown"

/** The agent or tool behind a Markdown read, from its User-Agent. */
export type AgentFamily =
  | "claude"
  | "openai"
  | "perplexity"
  | "google"
  | "cursor"
  | "copilot"
  | "http_client"
  | "crawler"
  | "browser"
  | "other"

export type DocsFeedbackReason = "missing_information" | "hard_to_follow" | "code_failed" | "outdated" | "other"

/** Every event and its properties. */
export interface AnalyticsEvents {
  // Landing and site chrome
  readonly cta_clicked: { readonly cta: string; readonly location: Location; readonly href: string }
  readonly nav_menu_opened: { readonly menu: string }
  readonly nav_link_clicked: { readonly location: Location; readonly label: string; readonly href: string }
  readonly mobile_menu_opened: Record<string, never>
  readonly section_viewed: { readonly section_id: string; readonly section_index: number }
  readonly setup_prompt_copied: { readonly location: Location }
  readonly install_command_copied: { readonly location: Location; readonly command: string }
  readonly outbound_link_clicked: {
    readonly host: string
    readonly href: string
    readonly location: Location
  }
  readonly social_link_clicked: { readonly site: SocialSite; readonly location: Location }
  // Docs
  readonly docs_page_viewed: {
    readonly slug: string
    readonly package: string
    readonly title: string
    readonly is_reference: boolean
  }
  readonly docs_prompt_copied: { readonly slug: string; readonly has_page_prompt: boolean }
  readonly docs_markdown_copied: { readonly slug: string }
  readonly docs_code_copied: { readonly slug: string; readonly language: string; readonly lines: number }
  readonly docs_search_opened: Record<string, never>
  readonly docs_search_performed: { readonly query: string; readonly query_length: number }
  readonly docs_search_result_clicked: { readonly result_url: string; readonly query_length: number }
  readonly docs_feedback_submitted: { readonly slug: string; readonly is_helpful: boolean }
  readonly docs_feedback_reason_selected: { readonly slug: string; readonly reason: DocsFeedbackReason }
  readonly docs_toc_clicked: { readonly slug: string; readonly heading: string }
  // Blog
  readonly blog_post_viewed: { readonly slug: string; readonly category: string; readonly reading_minutes: number }
  readonly blog_read_depth_reached: { readonly slug: string; readonly percent: 25 | 50 | 75 | 100 }
  readonly blog_post_read: { readonly slug: string; readonly seconds_on_page: number }
  readonly blog_category_selected: { readonly category: string }
  readonly blog_search_opened: Record<string, never>
  readonly blog_subscribe_clicked: { readonly location: Location }
  // Policies
  readonly policy_viewed: { readonly slug: string; readonly kind: string }
  readonly policies_filter_selected: { readonly kind: string }
  readonly policies_search_opened: Record<string, never>
  readonly policy_address_copied: { readonly slug: string; readonly contract: string }
  readonly policy_explorer_clicked: { readonly slug: string; readonly contract: string; readonly chain: string }
  // Ecosystem
  readonly ecosystem_project_viewed: { readonly slug: string; readonly category: string }
  readonly ecosystem_filter_selected: { readonly category: string }
  readonly ecosystem_search_opened: Record<string, never>
  readonly ecosystem_project_link_clicked: {
    readonly slug: string
    readonly link: "site" | "github" | "demo" | "x"
  }
  // Agents (server-side)
  readonly agent_content_fetched: { readonly path: string; readonly content: AgentContent; readonly agent: AgentFamily }
  // Errors
  readonly page_not_found: { readonly path: string; readonly referrer_host: string }
  readonly route_error: { readonly path: string; readonly message: string }
}

export type AnalyticsEvent = keyof AnalyticsEvents

/** The area an event belongs to, for PostHog tags and dashboard grouping. */
export type EventArea = "landing" | "docs" | "agents" | "blog" | "policies" | "ecosystem" | "errors"

/** What each event means, for people reading PostHog. Every event must have one. */
export const EVENT_DEFINITIONS: {
  readonly [E in AnalyticsEvent]: { readonly area: EventArea; readonly description: string }
} = {
  cta_clicked: {
    area: "landing",
    description: "A call to action was clicked: Get started, Read the docs, and the like."
  },
  nav_menu_opened: {
    area: "landing",
    description: "A header menu panel opened (Product, Developers, Agents, Resources)."
  },
  nav_link_clicked: {
    area: "landing",
    description: "A link in the header menus, the mobile menu or the footer was clicked."
  },
  mobile_menu_opened: { area: "landing", description: "The mobile menu sheet opened." },
  section_viewed: {
    area: "landing",
    description: "Half of a landing section came into view, once per section per page view."
  },
  setup_prompt_copied: { area: "landing", description: "The agent setup prompt was copied." },
  install_command_copied: { area: "landing", description: "The SDK install command was copied." },
  outbound_link_clicked: { area: "landing", description: "A link to another site was clicked, anywhere." },
  social_link_clicked: { area: "landing", description: "A GitHub, X, Telegram or RSS link was clicked." },
  docs_page_viewed: { area: "docs", description: "A docs page was opened, once per page." },
  docs_prompt_copied: { area: "docs", description: "A docs page's agent prompt was copied." },
  docs_markdown_copied: { area: "docs", description: "A docs page was copied as Markdown." },
  docs_code_copied: { area: "docs", description: "A code block in the docs was copied." },
  docs_search_opened: { area: "docs", description: "The docs search opened." },
  docs_search_performed: {
    area: "docs",
    description: "A docs search settled on a query (debounced; query truncated to 100 characters)."
  },
  docs_search_result_clicked: { area: "docs", description: "A docs search result was opened." },
  docs_feedback_submitted: { area: "docs", description: "A reader answered 'Was this page helpful?'." },
  docs_feedback_reason_selected: { area: "docs", description: "After answering no, a reader picked what was wrong." },
  docs_toc_clicked: { area: "docs", description: "A heading in a docs page's table of contents was clicked." },
  blog_post_viewed: { area: "blog", description: "A blog post was opened." },
  blog_read_depth_reached: { area: "blog", description: "A reader scrolled through 25, 50, 75 or 100% of a post." },
  blog_post_read: {
    area: "blog",
    description: "A reader reached the end of a post after spending at least 40% of its reading time."
  },
  blog_category_selected: { area: "blog", description: "A blog category filter was picked." },
  blog_search_opened: { area: "blog", description: "The blog search opened." },
  blog_subscribe_clicked: { area: "blog", description: "The blog's Subscribe (RSS) button was clicked." },
  policy_viewed: { area: "policies", description: "A policy page was opened." },
  policies_filter_selected: { area: "policies", description: "A policy kind filter was picked." },
  policies_search_opened: { area: "policies", description: "The policy search opened." },
  policy_address_copied: { area: "policies", description: "A policy contract's address was copied." },
  policy_explorer_clicked: { area: "policies", description: "A policy contract was opened on a block explorer." },
  ecosystem_project_viewed: { area: "ecosystem", description: "An ecosystem case study was opened." },
  ecosystem_filter_selected: { area: "ecosystem", description: "An ecosystem category filter was picked." },
  ecosystem_search_opened: { area: "ecosystem", description: "The ecosystem search opened." },
  ecosystem_project_link_clicked: {
    area: "ecosystem",
    description: "A case study's site, GitHub, demo or X link was clicked."
  },
  agent_content_fetched: {
    area: "agents",
    description: "An agent or tool fetched llms.txt, llms-full.txt or a docs page as Markdown (captured on the server)."
  },
  page_not_found: { area: "errors", description: "A page that doesn't exist was requested." },
  route_error: { area: "errors", description: "A page failed to render." }
}

/** Properties registered on every event (super properties) and added per page (see page-context.ts). */
export const COMMON_PROPERTIES = {
  app: "Always 'web': namera.ai, as opposed to other Namera surfaces.",
  app_env: "'production' on namera.ai, 'preview' on any other host.",
  release: "The deploy's commit (12 characters), or 'dev'.",
  taxonomy_version: "The event catalogue's version (TAXONOMY_VERSION).",
  page_type:
    "The kind of page: home, docs, docs_reference, blog_index, blog_post, policies_index, policy, ecosystem_index, ecosystem_project, other.",
  page_slug: "The page's slug within its section, when it has one.",
  viewport: "phone, tablet or desktop, from the window width."
} as const
