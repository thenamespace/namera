/** Policy kinds, in the order the registry shows them. */
export const policyKinds = ["call", "limit", "signing", "execution"] as const
export type PolicyKind = (typeof policyKinds)[number]

/** Categories of ecosystem projects. */
export const ecosystemCategories = ["trading", "payments", "defi", "infrastructure", "consumer"] as const
