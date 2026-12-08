/** Policy kinds, in the order the registry shows them. */
export const policyKinds = ["call", "limit", "signing", "execution"] as const
export type PolicyKind = (typeof policyKinds)[number]

/** Categories of ecosystem projects. */
export const ecosystemCategories = ["trading", "payments", "defi", "infrastructure", "consumer"] as const

/** Categories of blog posts, in the order the blog's filters show them. */
export const blogCategories = ["company", "product", "engineering", "guides", "research"] as const
export type BlogCategory = (typeof blogCategories)[number]
