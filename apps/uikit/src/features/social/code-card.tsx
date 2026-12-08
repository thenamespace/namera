import { getHighlighter } from "@namera-ai/ui/code/highlighter"
import { cn } from "@namera-ai/ui/lib/cn"
import { type CSSProperties, useEffect, useState } from "react"

interface Token {
  readonly content: string
  readonly offset: number
  readonly color?: string | undefined
}

const plainLines = (code: string): Array<Array<Token>> => {
  let offset = 0
  return code.split("\n").map((content) => {
    const line = [{ content, offset }]
    offset += content.length + 1
    return line
  })
}

/** The code as shiki tokens in the Namera theme, plain lines until the highlighter loads. */
function useTokens(code: string): ReadonlyArray<ReadonlyArray<Token>> {
  const [tokens, setTokens] = useState<{ readonly code: string; readonly lines: Array<Array<Token>> }>()
  useEffect(() => {
    let live = true
    void getHighlighter().then((highlighter) => {
      if (live) setTokens({ code, lines: highlighter.codeToTokens(code, { lang: "ts", theme: "namera" }).tokens })
    })
    return () => {
      live = false
    }
  }, [code])
  return tokens?.code === code ? tokens.lines : plainLines(code)
}

/** A code window inside an artboard: three dots, the file name, then highlighted TypeScript. Sizes are artboard px. */
export function CodeCard(
  { file, code, fontSize = 22, className, style }: {
    readonly file: string
    readonly code: string
    readonly fontSize?: number
    readonly className?: string
    readonly style?: CSSProperties
  }
) {
  const lines = useTokens(code)
  return (
    <div
      className={cn(
        "absolute overflow-hidden rounded-[22px] bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-2),inset_0_1px_0_rgb(255_255_255/0.07),0_40px_90px_-30px_#000]",
        className
      )}
      style={style}
    >
      <div className="flex h-14 items-center gap-3 border-b border-line-1 px-[22px] font-sans text-[17px] font-medium text-fg-3">
        {[0, 1, 2].map((dot) => (
          <i key={dot} className="size-[13px] rounded-full shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.16)]" />
        ))}
        <span className="ml-2">{file}</span>
      </div>
      <pre
        className="m-0 px-[1.4em] pt-[1.2em] pb-[1.4em] font-mono leading-[1.62] whitespace-pre text-fg-2"
        style={{ fontSize }}
      >
        <code>
          {lines.map((line, i) => (
            <span key={line[0]?.offset ?? i} className="block min-h-[1lh]">
              {line.map((token) => <span key={token.offset} style={{ color: token.color }}>{token.content}</span>)}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
