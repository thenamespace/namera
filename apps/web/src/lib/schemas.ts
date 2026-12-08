import { pageSchema } from "fumadocs-core/source/schema"
import { z } from "zod"
import { authorIds } from "./authors.ts"
import { blogCategories, ecosystemCategories, policyKinds } from "./taxonomy.ts"

/**
 * A docs page. `type` says which kind of page it is (see DOCS_STYLE.md); generated reference pages are `reference`.
 * `prompt` is the agent prompt for the page; pages without one get a prompt built from the title and description.
 */
export const docsPageSchema = pageSchema.extend({
  type: z.enum(["tutorial", "guide", "concept", "reference"]).optional(),
  /** What the page's "Copy prompt" button copies: a request a reader pastes into their coding agent. */
  prompt: z.string().optional()
})

/**
 * A policy page. `contracts` names the modules of `@namera-ai/contracts` whose deployments render as the address table;
 * `community` policies are written by others and reviewed by us before they're merged.
 */
export const policySchema = pageSchema.extend({
  /** The policy's plain name, such as "Spending limit"; `title` stays the builder's short name. */
  name: z.string(),
  builder: z.string().regex(/^Policy\.\w+$/),
  /** The shortest useful call, shown on the policy's card. */
  snippet: z.string(),
  /** The docs guide that walks through it, as a path under /docs. */
  guide: z.string().optional(),
  kind: z.enum(policyKinds),
  source: z.enum(["official", "community"]).default("official"),
  /** The `@namera-ai/contracts` modules that enforce it on chain, whose addresses the page lists. */
  contracts: z.array(z.string()).default([]),
  summary: z.string(),
  since: z.string().default("2.0.0"),
  related: z.array(z.string()).default([]),
  author: z.object({ name: z.string(), url: z.url().optional() }).optional()
})
export type PolicyFrontmatter = z.infer<typeof policySchema>

/** A product built on Namera. `policies` are policy slugs; each policy page lists the projects that use it. */
export const ecosystemSchema = pageSchema.extend({
  tagline: z.string(),
  category: z.enum(ecosystemCategories),
  url: z.url(),
  /** Source code, shown as a GitHub link. */
  repo: z.url().optional(),
  /** A video walkthrough. */
  demo: z.url().optional(),
  /** The product's X account. */
  x: z.url().optional(),
  /** A wide image (1200 × 630) at the top of the case study. */
  cover: z.string().optional(),
  chains: z.array(z.string()).min(1),
  policies: z.array(z.string()).default([]),
  status: z.enum(["live", "beta", "hackathon"]),
  logo: z.string().optional()
})
export type EcosystemFrontmatter = z.infer<typeof ecosystemSchema>

/** A blog post. Drafts build in development only. */
export const blogSchema = pageSchema.extend({
  /** First published, YYYY-MM-DD. */
  date: z.iso.date(),
  /** Last meaningfully changed, YYYY-MM-DD. */
  updated: z.iso.date().optional(),
  /** Ids from src/lib/authors.ts. */
  authors: z.array(z.enum(authorIds)).min(1),
  category: z.enum(blogCategories),
  /** Shown large at the top of the blog. */
  featured: z.boolean().default(false),
  /** A 1200 × 630 image under public/; without one the post's generated OG image stands in. */
  cover: z.string().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false)
})
export type BlogFrontmatter = z.infer<typeof blogSchema>
