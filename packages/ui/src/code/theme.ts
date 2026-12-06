import type { ThemeRegistration } from "shiki/core"

/** Greyscale structure, white for what you type, one cool accent for strings. */
export const nameraTheme: ThemeRegistration = {
  name: "namera",
  type: "dark",
  colors: { "editor.background": "#00000000", "editor.foreground": "#c9cbce" },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#4e5256", fontStyle: "italic" } },
    {
      scope: [
        "keyword",
        "storage",
        "storage.type",
        "keyword.control",
        "keyword.operator.new",
        "keyword.control.import",
        "keyword.control.from"
      ],
      settings: { foreground: "#7d8187" }
    },
    {
      scope: ["string", "string.quoted", "string.template", "punctuation.definition.string"],
      settings: { foreground: "#9fe5c9" }
    },
    { scope: ["constant.numeric", "constant.language", "support.constant"], settings: { foreground: "#f2f2f3" } },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call entity.name.function"],
      settings: { foreground: "#ffffff" }
    },
    {
      scope: [
        "entity.name.type",
        "support.type",
        "support.class",
        "entity.name.class",
        "variable.other.constant.object"
      ],
      settings: { foreground: "#e6e6e8" }
    },
    {
      scope: ["variable", "variable.other.readwrite", "meta.object-literal.key", "variable.parameter"],
      settings: { foreground: "#c9cbce" }
    },
    { scope: ["punctuation", "meta.brace", "keyword.operator"], settings: { foreground: "#62666b" } },
    { scope: ["entity.name.tag", "support.class.component"], settings: { foreground: "#ffffff" } },
    { scope: ["entity.other.attribute-name"], settings: { foreground: "#a3a6aa" } }
  ]
}
