/*
 * The event catalogue as PostHog Data management definitions: each event's description and tags, each property's
 * description and type. A definition exists only once PostHog has ingested the event or property, so the apply step
 * reports the missing ones for a later run.
 */
import { COMMON_PROPERTIES, EVENT_DEFINITIONS } from "../../apps/web/src/lib/analytics/events.ts"
import type { AnalyticsEvent } from "../../apps/web/src/lib/analytics/events.ts"
import type { CatalogueProperty, CommonProperty } from "./query.ts"

/** The tag every definition and object this command manages carries. */
export const TAG = "namera-web"

export type PropertyType = "String" | "Numeric" | "Boolean"

export interface EventDefinition {
  readonly name: AnalyticsEvent
  readonly description: string
  readonly tags: ReadonlyArray<string>
}

export interface PropertyDefinition {
  readonly name: string
  readonly description: string
  readonly type: PropertyType
}

/** Every catalogue property, described once by key; the mapped type fails the build when an event adds a new one. */
const PROPERTIES: { readonly [K in CatalogueProperty | CommonProperty]: readonly [PropertyType, string] } = {
  cta: ["String", "The call to action's id (data-cta), e.g. get-started, read-docs."],
  location: ["String", "Where on the page the click came from: header, hero, footer, docs, and so on."],
  href: ["String", "The link's target."],
  menu: ["String", "The header menu opened: Product, Developers, Agents or Resources."],
  label: ["String", "The link's visible text."],
  section_id: ["String", "The landing section (data-section): hero, logos, how-it-works, ... closing-cta."],
  section_index: ["Numeric", "The section's position on the page, from 0."],
  command: ["String", "The install command copied."],
  host: ["String", "The outbound link's host."],
  site: ["String", "The social site: github, x, telegram or rss."],
  slug: ["String", "The page's slug within its section (docs, blog, policies, ecosystem)."],
  package: ["String", "The first part of the docs page's slug: sdk, contracts or reference."],
  title: ["String", "The docs page's title."],
  is_reference: ["Boolean", "Whether the docs page is API reference."],
  has_page_prompt: ["Boolean", "Whether the docs page has its own agent prompt."],
  language: ["String", "The copied code block's language."],
  lines: ["Numeric", "Lines in the copied code block."],
  query: ["String", "The docs search query, truncated to 100 characters."],
  query_length: ["Numeric", "The search query's length in characters."],
  result_url: ["String", "The docs search result opened."],
  is_helpful: ["Boolean", "The reader's answer to 'Was this page helpful?'."],
  reason: [
    "String",
    "What was wrong with the page: missing_information, hard_to_follow, code_failed, outdated, other."
  ],
  heading: ["String", "The table of contents heading clicked."],
  category: ["String", "The blog or ecosystem category."],
  reading_minutes: ["Numeric", "The blog post's estimated reading time."],
  percent: ["Numeric", "The blog read depth reached: 25, 50, 75 or 100."],
  seconds_on_page: ["Numeric", "Seconds on the post when it counted as read."],
  kind: ["String", "The policy kind."],
  contract: ["String", "The policy contract's name."],
  chain: ["String", "The chain of the block explorer opened."],
  link: ["String", "The case study link clicked: site, github, demo or x."],
  path: ["String", "The requested path."],
  content: ["String", "What an agent read: llms, llms_full or markdown."],
  agent: ["String", "The agent family behind a Markdown read, from its User-Agent."],
  referrer_host: ["String", "The host that linked to a missing page."],
  message: ["String", "The route error's message."],
  app: ["String", COMMON_PROPERTIES.app],
  app_env: ["String", COMMON_PROPERTIES.app_env],
  release: ["String", COMMON_PROPERTIES.release],
  taxonomy_version: ["Numeric", COMMON_PROPERTIES.taxonomy_version],
  page_type: ["String", COMMON_PROPERTIES.page_type],
  page_slug: ["String", COMMON_PROPERTIES.page_slug],
  viewport: ["String", COMMON_PROPERTIES.viewport]
}

export const eventDefinitions = (): ReadonlyArray<EventDefinition> =>
  (Object.keys(EVENT_DEFINITIONS) as ReadonlyArray<AnalyticsEvent>).map((name) => ({
    name,
    description: EVENT_DEFINITIONS[name].description,
    tags: [EVENT_DEFINITIONS[name].area, TAG]
  }))

export const propertyDefinitions = (): ReadonlyArray<PropertyDefinition> =>
  Object.entries(PROPERTIES).map(([name, [type, description]]) => ({ name, type, description }))
