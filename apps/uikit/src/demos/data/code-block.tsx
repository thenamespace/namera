import { CodeBlock, CodeCommand, CodeTabs } from "@namera-ai/ui/code/code-block"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CommandIcon } from "@namera-ai/ui/icons/set"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Highlighted code with line numbers, marked lines, diffs, file tabs and a copy button."
}

const files = [
  {
    name: "fetcher.ts",
    highlight: [3, 4, 5, 6],
    code: `export async function fetcher<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init)
  if (!response.ok) {
    throw new Error(\`Request failed with \${response.status}\`)
  }
  return response.json() as Promise<T>
}`
  },
  {
    name: "utils.ts",
    highlight: [3, 4],
    code: `import { clsx, type ClassValue } from "clsx"

export const cn = (...inputs: ClassValue[]) => clsx(inputs)
export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))`
  },
  {
    name: "page.tsx",
    highlight: [4],
    code: `import { fetcher } from "./fetcher"

export default async function Page() {
  const posts = await fetcher<Post[]>("/api/posts")

  return <PostList posts={posts} />
}`
  }
]

const install = [
  { name: "pnpm", lang: "bash" as const, code: "pnpm add date-fns zod" },
  { name: "npm", lang: "bash" as const, code: "npm install date-fns zod" },
  { name: "bun", lang: "bash" as const, code: "bun add date-fns zod" }
]

const wide = "block"

export default function CodeBlockDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="File tabs" className={wide}>
        <CodeTabs files={files} label="Files" />
      </Preview>

      <Preview label="Install" className="grid grid-cols-2 items-start gap-4">
        <CodeTabs files={install} label="Package manager" gutter="prompt" icon={<Icon icon={CommandIcon} />} />
        <CodeCommand command="pnpm add date-fns zod" />
      </Preview>

      <Preview label="Highlighted lines" className={wide}>
        <CodeBlock
          title="schema.ts"
          lang="ts"
          highlight={[3, 4, 5, 6, 7]}
          code={`export const User = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(["admin", "member", "viewer"]),
  createdAt: z.coerce.date(),
  avatar: z.string().url().optional()
})`}
        />
      </Preview>

      <Preview label="Diff" className={wide}>
        <CodeBlock
          title="config.ts"
          lang="ts"
          removed={[2]}
          added={[3]}
          code={`export const config = {
  timeout: 5_000,
  timeout: 10_000,
  retries: 3
}`}
        />
      </Preview>

      <Preview label="Bare" className={wide}>
        <CodeBlock bare gutter="none" lang="json" code={`{ "name": "my-app", "version": "1.0.0" }`} />
      </Preview>
    </div>
  )
}
