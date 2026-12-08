import { createHighlighterCore, type HighlighterCore } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"
import { nameraTheme } from "./theme.ts"

export { nameraTheme }

/** The languages Namera's code blocks highlight. Anything else renders as plain text. */
export type CodeLanguage = "ts" | "tsx" | "typescript" | "bash" | "sh" | "json" | "css" | "text"

let highlighter: Promise<HighlighterCore> | undefined

/**
 * The shared highlighter: shiki's fine-grained core with the JavaScript regex engine (no WebAssembly), the Namera
 * theme and the few grammars the docs need, loaded once on first use.
 */
export const getHighlighter = (): Promise<HighlighterCore> => {
  highlighter ??= createHighlighterCore({
    themes: [nameraTheme],
    langs: [
      import("shiki/langs/tsx.mjs"),
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/bash.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/css.mjs")
    ],
    engine: createJavaScriptRegexEngine()
  })
  return highlighter
}
