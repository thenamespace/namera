import { ArrowLeft01Icon, ArrowRight01Icon, SourceCodeIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { type ComponentProps, type ReactNode, useEffect, useState } from "react"
import { ShikiMagicMove } from "shiki-magic-move/react"
import type { HighlighterCore } from "shiki/core"
import { useMediaQuery } from "usehooks-ts"
import { Button } from "../components/ui/button.tsx"
import { cn } from "../lib/cn.ts"
import { CopyButton } from "./code-block.tsx"
import { type CodeLanguage, getHighlighter } from "./highlighter.tsx"

// shiki-magic-move's own stylesheet (dist/style.css), with its easing replaced by --ease-glide. React hoists and
// dedupes it, so the component works without the app importing package CSS.
const magicMoveCss =
  ".shiki-magic-move-container{position:relative;white-space:pre;background:transparent!important}.shiki-magic-move-line-number{opacity:.3;user-select:none}.shiki-magic-move-item{display:inline-block;transition:color var(--smm-duration,.5s) var(--smm-easing,ease)}.shiki-magic-move-enter-active,.shiki-magic-move-leave-active,.shiki-magic-move-move{transition:all var(--smm-duration,.5s) var(--smm-easing,ease)}.shiki-magic-move-container-resize,.shiki-magic-move-container-restyle{transition:all var(--smm-duration,.5s) var(--smm-easing,ease);transition-delay:calc(var(--smm-duration,.5s)*var(--smm-delay-container,1))}.shiki-magic-move-move{transition-delay:calc(var(--smm-duration,.5s)*var(--smm-delay-move,1) + var(--smm-stagger,0));z-index:1}.shiki-magic-move-enter-active{transition-delay:calc(var(--smm-duration,.5s)*var(--smm-delay-enter,1) + var(--smm-stagger,0));z-index:1}.shiki-magic-move-leave-active{transition-delay:calc(var(--smm-duration,.5s)*var(--smm-delay-leave,1) + var(--smm-stagger,0))}.shiki-magic-move-enter-from,.shiki-magic-move-leave-to{opacity:0}br.shiki-magic-move-leave-active{display:none}"

export interface MagicMoveStep {
  /** Short name in the step footer, e.g. "Policies". */
  readonly label: string
  readonly code: string
}

export interface MagicMoveProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  readonly steps: ReadonlyArray<MagicMoveStep>
  readonly lang?: CodeLanguage
  /** File name in the title bar. */
  readonly title?: ReactNode
  readonly defaultStep?: number
  /** Called when the reader moves to another step, e.g. to sync an output panel. */
  readonly onStepChange?: (step: number) => void
}

/**
 * Code that builds up step by step: tokens glide to their new places between states (shiki-magic-move). Steps are
 * numbered in the footer, with previous and next; reduced motion swaps them without animating.
 */
export function MagicMove(
  { steps, lang = "ts", title, defaultStep = 0, onStepChange, className, ...props }: MagicMoveProps
) {
  const [step, setStep] = useState(defaultStep)
  // Pass a stable callback (a state setter): it runs after each step change.
  useEffect(() => onStepChange?.(step), [step, onStepChange])
  const [highlighter, setHighlighter] = useState<HighlighterCore>()
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)")

  useEffect(() => {
    let live = true
    void getHighlighter().then((loaded) => {
      if (live) setHighlighter(loaded)
    })
    return () => {
      live = false
    }
  }, [])

  const last = steps.length - 1
  const code = steps[step]?.code ?? ""

  return (
    <div
      data-slot="magic-move"
      className={cn(
        "relative w-full min-w-0 overflow-hidden rounded-[20px] bg-ink-1 shadow-[inset_0_0_0_1px_var(--line-1)]",
        className
      )}
      {...props}
    >
      <style href="namera-magic-move" precedence="default">{magicMoveCss}</style>
      <div className="flex h-11 items-center gap-1 border-b border-line-1 pr-2 pl-2.5">
        {title !== undefined && (
          <span className="relative inline-flex h-[30px] items-center gap-[7px] px-2.5 font-mono text-[12.5px] leading-none text-fg-1 [&_svg]:size-[13px] after:absolute after:inset-x-2.5 after:-bottom-[7px] after:h-px after:bg-fg-1 after:shadow-[0_0_8px_rgb(255_255_255/0.6)]">
            <HugeiconsIcon icon={SourceCodeIcon} strokeWidth={1.6} aria-hidden="true" />
            {title}
          </span>
        )}
        <CopyButton value={code} className="ml-auto" />
      </div>
      <div
        aria-live="polite"
        className="relative min-h-[284px] overflow-x-auto py-[18px] pr-[22px] pl-5 font-mono text-[13.5px] leading-[22px] text-[#c9cbce] [&_pre]:m-0"
      >
        {highlighter === undefined
          ? <pre className="whitespace-pre">{code}</pre>
          : (
            <ShikiMagicMove
              highlighter={highlighter}
              lang={lang}
              theme="namera"
              code={code}
              options={{
                duration: reduceMotion ? 0 : 620,
                stagger: 2,
                lineNumbers: false,
                easing: "var(--ease-glide)"
              }}
            />
          )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-1 py-2.5 pr-2.5 pl-[18px]">
        <ol
          aria-label="Steps"
          className="m-0 flex max-w-full min-w-0 list-none items-center gap-1.5 overflow-x-auto p-0 [scrollbar-width:none]"
        >
          {steps.map((item, index) => (
            <li key={item.label} className="contents">
              <button
                type="button"
                aria-current={index === step ? "step" : undefined}
                data-done={index < step ? "" : undefined}
                onClick={() => setStep(index)}
                className={cn(
                  "group/step inline-flex h-7 shrink-0 cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent pr-2.5 pl-1.5",
                  "font-sans text-xs leading-none font-medium text-fg-3 transition-colors duration-(--duration-fast) ease-glide",
                  "hover:text-fg-1 aria-[current=step]:bg-ink-3 aria-[current=step]:text-fg-1",
                  "focus-visible:outline-none focus-visible:focus-ring"
                )}
              >
                <i
                  className={cn(
                    "grid size-[18px] place-items-center rounded-md font-mono text-[10.5px] leading-none not-italic",
                    "shadow-[inset_0_0_0_0.75px_var(--line-2)] transition-[background,color,box-shadow] duration-(--duration-fast)",
                    "group-data-done/step:text-fg-1 group-data-done/step:shadow-[inset_0_0_0_0.75px_var(--line-3)]",
                    "group-aria-[current=step]/step:bg-fg-1 group-aria-[current=step]/step:text-black group-aria-[current=step]/step:shadow-none"
                  )}
                >
                  {index + 1}
                </i>
                {item.label}
              </button>
            </li>
          ))}
        </ol>
        <div className="flex gap-1.5">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Previous step"
            disabled={step === 0}
            onClick={() => setStep((current) => Math.max(0, current - 1))}
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} strokeWidth={1.8} />
          </Button>
          <Button
            size="icon-sm"
            aria-label="Next step"
            disabled={step === last}
            onClick={() => setStep((current) => Math.min(last, current + 1))}
          >
            <HugeiconsIcon icon={ArrowRight01Icon} strokeWidth={1.8} />
          </Button>
        </div>
      </div>
    </div>
  )
}
