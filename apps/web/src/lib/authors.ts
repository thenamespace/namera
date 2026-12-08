/** A person or team who writes on the blog. */
export interface Author {
  readonly name: string
  /** A team writes as an organization in structured data; anyone else as a person. */
  readonly kind?: "person" | "organization"
  /** Shown under the name on a post. */
  readonly role?: string
  /** A square image under public/; without one the byline shows the Namera mark. */
  readonly avatar?: string
  readonly x?: string
  readonly github?: string
  /** A personal site. */
  readonly url?: string
}

/** Everyone who writes on the blog, by the id posts list in `authors`. Add a person here before their first post. */
export const AUTHORS = {
  vedant: {
    name: "Vedant Chainani",
    url: "https://envoy1084.xyz",
    avatar: "/blog/authors/vedant.webp",
    kind: "person",
    x: "https://x.com/envoy1084",
    github: "https://github.com/envoy1084"
  },
  namera: {
    name: "Namera team",
    kind: "organization",
    x: "https://x.com/namera_ai",
    github: "https://github.com/thenamespace/namera"
  }
} as const satisfies Record<string, Author>

export type AuthorId = keyof typeof AUTHORS
export const authorIds = Object.keys(AUTHORS) as [AuthorId, ...Array<AuthorId>]
