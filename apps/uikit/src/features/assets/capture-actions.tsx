import { Button } from "@namera-ai/ui/components/ui/button"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, CopyIcon, DownloadIcon } from "@namera-ai/ui/icons/set"
import { TextMorph } from "@namera-ai/ui/motion/text-morph"
import { useState } from "react"
import { recordCanvas, videoFormat } from "./canvas-capture.ts"
import { copyPng, download } from "./export.ts"

export interface CaptureActionsProps {
  /** File name without extension. */
  readonly name: string
  /** Builds the PNG. */
  readonly png: () => Promise<Blob>
  /** The canvas to record, for assets that move; no video button without it. */
  readonly canvas?: () => HTMLCanvasElement | null
  /** Length of the recording. */
  readonly seconds?: number
}

type Busy = "copy" | "png" | "video" | undefined

/** Copy and download a rendered asset as PNG, and for moving ones record a short video. */
export function CaptureActions({ name, png, canvas, seconds = 6 }: CaptureActionsProps) {
  const [busy, setBusy] = useState<Busy>()
  const [copied, setCopied] = useState(false)
  const format = canvas === undefined ? undefined : videoFormat()
  const run = async (action: Exclude<Busy, undefined>, work: () => Promise<void>) => {
    setBusy(action)
    try {
      await work()
    } finally {
      setBusy(undefined)
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        disabled={busy !== undefined}
        onClick={() =>
          run("copy", async () => {
            await copyPng(png())
            setCopied(true)
            setTimeout(() => setCopied(false), 1400)
          })}
      >
        <Icon icon={copied ? CheckIcon : CopyIcon} size={14} className={copied ? "text-allow" : undefined} />
        <TextMorph>{copied ? "Copied" : "Copy PNG"}</TextMorph>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={busy !== undefined}
        onClick={() => run("png", async () => download(await png(), `${name}.png`))}
      >
        <Icon icon={DownloadIcon} size={14} />
        PNG
      </Button>
      {format !== undefined && canvas !== undefined && (
        <Button
          variant="ghost"
          size="sm"
          disabled={busy !== undefined}
          onClick={() =>
            run("video", async () => {
              const element = canvas()
              if (element === null) throw new Error("Nothing on screen to record")
              download(await recordCanvas(element, seconds), `${name}.${format.extension}`)
            })}
        >
          <Icon icon={DownloadIcon} size={14} />
          <TextMorph>{busy === "video" ? `Recording ${seconds}s` : format.extension.toUpperCase()}</TextMorph>
        </Button>
      )}
    </div>
  )
}
