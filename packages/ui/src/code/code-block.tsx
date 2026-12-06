import { Copy01Icon, SourceCodeIcon, Tick02Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs"
import { type ComponentProps, type ReactNode, useEffect, useState } from "react"
import { cn } from "../lib/cn.ts"
import { type CodeLanguage, getHighlighter } from "./highlighter.tsx"

interface Token {
  readonly content: string
  /** Offset of the token in the code; unique, so it keys the token. */
  readonly offset: number
  readonly color?: string | undefined
  readonly fontStyle?: number | undefined
}

const plainLines = (code: string): Array<Array<Token>> => {
  let offset = 0
  return code.split("\n").map((content) => {
    const line = [{ content, offset }]
    offset += content.length + 1
    return line
  })
}

/** The code as plain lines first, then as highlighted tokens once shiki has loaded, in the same layout. */
function useTokens(code: string, lang: CodeLanguage): Array<Array<Token>> {
  const [highlighted, setHighlighted] = useState<{ readonly key: string; readonly lines: Array<Array<Token>> }>()
  const key = `${lang}\u0000${code}`

  useEffect(() => {
    if (lang === "text") return
    let live = true
    void getHighlighter().then((highlighter) => {
      if (!live) return
      const { tokens } = highlighter.codeToTokens(code, { lang, theme: "namera" })
      setHighlighted({ key, lines: tokens })
    })
    return () => {
      live = false
    }
  }, [code, lang, key])

  return highlighted?.key === key ? highlighted.lines : plainLines(code)
}

// shiki's FontStyle flags
const ITALIC = 1
const BOLD = 2

export interface CodeBodyProps extends Omit<ComponentProps<"pre">, "children"> {
  readonly code: string
  readonly lang?: CodeLanguage
  /** 1-based lines to light with the blue rail. */
  readonly highlight?: ReadonlyArray<number>
  /** 1-based lines added, for a diff. */
  readonly added?: ReadonlyArray<number>
  /** 1-based lines removed, for a diff. */
  readonly removed?: ReadonlyArray<number>
  /** What the gutter shows: line numbers, a shell prompt, or nothing. */
  readonly gutter?: "numbers" | "prompt" | "none"
}

const noLines: ReadonlyArray<number> = []

type Marks = Pick<Required<CodeBodyProps>, "added" | "removed" | "highlight">

const lineMark = (line: number, marks: Marks): "add" | "remove" | "highlight" | undefined => {
  if (marks.added.includes(line)) return "add"
  if (marks.removed.includes(line)) return "remove"
  if (marks.highlight.includes(line)) return "highlight"
  return undefined
}

const rail = "after:absolute after:inset-y-0 after:left-0 after:w-0.5"

/** The highlighted lines, without a frame. `CodeBlock` and `CodeTabs` frame it. */
export function CodeBody(
  {
    code,
    lang = "tsx",
    highlight = noLines,
    added = noLines,
    removed = noLines,
    gutter = "numbers",
    className,
    ...props
  }: CodeBodyProps
) {
  const source = code.replace(/^\n+|\s+$/g, "")
  const lines = useTokens(source, lang)

  return (
    <pre
      data-slot="code-body"
      className={cn(
        "m-0 overflow-x-auto bg-transparent py-4 font-mono text-[13.5px] leading-[22px] text-[#c9cbce] [scrollbar-width:thin]",
        className
      )}
      {...props}
    >
      <code className="block w-max min-w-full">
        {lines.map((tokens, index) => ({ tokens, line: index + 1 })).map(({ tokens, line }) => {
          const mark = lineMark(line, { added, removed, highlight })
          return (
            <span
              key={line}
              data-line={line}
              data-mark={mark}
              className={cn(
                "relative block pr-6",
                gutter === "none" && "pl-5",
                mark === "highlight" && [
                  "bg-[linear-gradient(90deg,rgb(74_163_255/0.12),rgb(74_163_255/0)_70%)]",
                  rail,
                  "after:bg-active after:shadow-[0_0_10px_var(--active)]"
                ],
                mark === "add" && ["bg-[linear-gradient(90deg,rgb(61_220_151/0.1),transparent_70%)]", rail, "after:bg-allow"],
                mark === "remove" && [
                  "bg-[linear-gradient(90deg,rgb(255_97_102/0.1),transparent_70%)] opacity-70",
                  rail,
                  "after:bg-deny"
                ]
              )}
            >
              {gutter !== "none" && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-block pr-[18px] text-right text-[#34373a] select-none",
                    gutter === "numbers" ? "w-11" : "w-10 pr-3.5 text-fg-4"
                  )}
                >
                  {gutter === "numbers" ? line : "$"}
                </span>
              )}
              {tokens.map((token) => (
                <span
                  key={token.offset}
                  style={{
                    color: token.color,
                    fontStyle: token.fontStyle !== undefined && token.fontStyle & ITALIC ? "italic" : undefined,
                    fontWeight: token.fontStyle !== undefined && token.fontStyle & BOLD ? 600 : undefined
                  }}
                >
                  {token.content}
                </span>
              ))}
              {tokens.length === 0 || (tokens.length === 1 && tokens[0]?.content === "") ? "\n" : null}
            </span>
          )
        })}
      </code>
    </pre>
  )
}

const COPIED_MS = 1600

export interface CopyButtonProps extends Omit<ComponentProps<"button">, "children" | "value" | "onClick"> {
  /** The text to put on the clipboard. */
  readonly value: string
  /** Accessible name before copying. */
  readonly label?: string
}

const face =
  "col-start-1 row-start-1 grid transition-[opacity,scale,filter] duration-(--duration-base) ease-spring [&_svg]:size-[15px]"
const hidden = "scale-60 opacity-0 blur-[2px] duration-(--duration-fast) ease-exit"

/** Copies `value`; the copy icon morphs into a green check, and the result is announced. */
export function CopyButton({ value, label = "Copy code", className, ...props }: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")

  useEffect(() => {
    if (status === "idle") return
    const timer = setTimeout(() => setStatus("idle"), COPIED_MS)
    return () => clearTimeout(timer)
  }, [status])

  const copy = () =>
    navigator.clipboard.writeText(value).then(
      () => setStatus("copied"),
      () => setStatus("failed")
    )

  const copied = status === "copied"
  return (
    <>
      <button
        type="button"
        data-slot="copy-button"
        data-copied={copied ? "" : undefined}
        aria-label={copied ? "Copied" : label}
        onClick={() => void copy()}
        className={cn(
          "relative grid size-[30px] shrink-0 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-fg-3",
          "transition-[color,background,scale] duration-(--duration-fast) ease-glide hover:bg-white/6 hover:text-fg-1",
          "active:scale-90 active:duration-75 not-active:ease-spring focus-visible:outline-none focus-visible:focus-ring",
          className
        )}
        {...props}
      >
        <span aria-hidden="true" className={cn(face, copied && hidden)}>
          <HugeiconsIcon icon={Copy01Icon} strokeWidth={1.6} />
        </span>
        <span aria-hidden="true" className={cn(face, "text-allow", !copied && hidden)}>
          <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
        </span>
      </button>
      <output aria-live="polite" className="sr-only">
        {copied ? "Copied to clipboard" : status === "failed" ? "Couldn't copy" : ""}
      </output>
    </>
  )
}

const frame =
  "relative w-full min-w-0 overflow-hidden rounded-[20px] bg-black shadow-[inset_0_0_0_0.5px_var(--line-3),var(--shadow-lift-2)]"
const bar = "flex h-11 items-center gap-3.5 border-b-[0.5px] border-line-1 pr-2 pl-4"

function WindowDots() {
  return (
    <span aria-hidden="true" className="flex gap-[7px]">
      {[0, 1, 2].map((dot) => (
        <i key={dot} className="size-2.5 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.15)]" />
      ))}
    </span>
  )
}

export interface CodeBlockProps extends Omit<CodeBodyProps, "title"> {
  /** File name or caption in the title bar. */
  readonly title?: ReactNode
  /** Drop the title bar; the copy button floats at the top right. */
  readonly bare?: boolean
}

/**
 * A highlighted code block in the Namera theme: title bar with window dots, line numbers, highlighted or diffed
 * lines and a copy button. Shows plain text until shiki loads, in the same layout.
 */
export function CodeBlock({ title, bare = false, className, code, ...props }: CodeBlockProps) {
  const source = code.replace(/^\n+|\s+$/g, "")
  return (
    <figure data-slot="code-block" className={cn(frame, "m-0", bare && "bg-transparent shadow-none", className)}>
      {bare ? <CopyButton value={source} className="absolute top-2.5 right-2.5 z-1" /> : (
        <figcaption className={bar}>
          <WindowDots />
          {title !== undefined && (
            <span className="truncate font-sans text-[12.5px] leading-none font-medium text-fg-2">{title}</span>
          )}
          <CopyButton value={source} className="ml-auto" />
        </figcaption>
      )}
      <CodeBody code={source} {...props} />
    </figure>
  )
}

export interface CodeFile {
  /** File name, shown on the tab; also the tab's value. */
  readonly name: string
  readonly code: string
  readonly lang?: CodeLanguage
  readonly highlight?: ReadonlyArray<number>
  readonly added?: ReadonlyArray<number>
  readonly removed?: ReadonlyArray<number>
}

export interface CodeTabsProps extends Omit<ComponentProps<"div">, "children" | "defaultValue"> {
  readonly files: ReadonlyArray<CodeFile>
  /** Accessible name of the tab list, e.g. "Files" or "Package manager". */
  readonly label: string
  readonly gutter?: CodeBodyProps["gutter"]
  /** Icon before each tab name. */
  readonly icon?: ReactNode
  readonly defaultValue?: string
}

const fileIcon = <HugeiconsIcon icon={SourceCodeIcon} strokeWidth={1.6} />

/** Several files (or one command per package manager) in one frame; ← and → move between the tabs. */
export function CodeTabs(
  {
    files,
    label,
    gutter,
    icon = fileIcon,
    defaultValue,
    className,
    ...props
  }: CodeTabsProps
) {
  const [value, setValue] = useState(defaultValue ?? files[0]?.name ?? "")
  const current = files.find((file) => file.name === value) ?? files[0]

  return (
    <div data-slot="code-tabs" className={cn(frame, className)} {...props}>
      <Tabs
        value={value}
        onValueChange={(next) => {
          if (next !== null) setValue(next)
        }}
      >
        <div className={cn(bar, "gap-1 overflow-x-auto pl-2.5 [scrollbar-width:none]")}>
          <TabsList aria-label={label} className="flex gap-1">
            {files.map((file) => (
              <TabsTab
                key={file.name}
                value={file.name}
                className={cn(
                  "relative inline-flex h-[30px] cursor-pointer items-center gap-[7px] rounded-lg border-0 bg-transparent px-2.5",
                  "font-mono text-[12.5px] leading-none whitespace-nowrap text-fg-3 [&_svg]:size-[13px]",
                  "transition-colors duration-(--duration-fast) ease-glide hover:text-fg-1 data-selected:text-fg-1",
                  "after:absolute after:inset-x-2.5 after:-bottom-1.5 after:h-px after:bg-fg-1 after:opacity-0",
                  "after:shadow-[0_0_8px_rgb(255_255_255/0.6)] after:transition-opacity after:duration-(--duration-fast)",
                  "data-selected:after:opacity-100 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_1.5px_rgb(74_163_255/0.6)]"
                )}
              >
                <span aria-hidden="true" className="contents">{icon}</span>
                {file.name}
              </TabsTab>
            ))}
          </TabsList>
          {current !== undefined && <CopyButton value={current.code.replace(/^\n+|\s+$/g, "")} className="ml-auto" />}
        </div>
        <div className="grid">
          {files.map(({ name, code, ...file }) => (
            <TabsPanel
              key={name}
              value={name}
              className={cn(
                "col-start-1 row-start-1 min-w-0 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_1.5px_rgb(74_163_255/0.6)]",
                "transition-[opacity,filter] duration-(--duration-base) ease-glide",
                "data-starting-style:opacity-0 data-starting-style:blur-[3px]",
                "data-ending-style:opacity-0 data-ending-style:duration-(--duration-fast) data-ending-style:ease-exit"
              )}
            >
              <CodeBody code={code} {...file} {...(gutter === undefined ? {} : { gutter })} />
            </TabsPanel>
          ))}
        </div>
      </Tabs>
    </div>
  )
}

export interface CodeCommandProps extends Omit<ComponentProps<"div">, "children"> {
  /** One shell command, shown after a `$` prompt. */
  readonly command: string
}

/** A single shell command on one line, with a copy button. */
export function CodeCommand({ command, className, ...props }: CodeCommandProps) {
  return (
    <div
      data-slot="code-command"
      className={cn(
        "flex h-11 max-w-full items-center gap-2.5 rounded-xl bg-black pr-1.5 pl-4 shadow-[inset_0_0_0_0.5px_var(--line-3)]",
        "font-mono text-[13.5px] leading-none text-fg-1",
        className
      )}
      {...props}
    >
      <code className="truncate">
        <span aria-hidden="true" className="text-fg-4 select-none">{"$ "}</span>
        {command}
      </code>
      <CopyButton value={command} label="Copy command" className="ml-auto" />
    </div>
  )
}
