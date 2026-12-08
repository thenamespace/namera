/** Policy kinds, in the order the registry shows them. */
export const policyKinds = ["call", "limit", "signing", "execution", "custom"] as const
export type PolicyKind = (typeof policyKinds)[number]

/** Categories of ecosystem projects. */
export const ecosystemCategories = ["trading", "payments", "defi", "infrastructure", "consumer"] as const
export type EcosystemCategory = (typeof ecosystemCategories)[number]

/** Categories of blog posts, in the order the blog's filters show them. */
export const blogCategories = ["announcements", "product", "engineering", "guides", "community", "company"] as const
export type BlogCategory = (typeof blogCategories)[number]
