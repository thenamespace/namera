import { Button } from "@namera-ai/ui/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuItemIcon, MenuTrigger } from "@namera-ai/ui/components/ui/menu"
import { Icon } from "@namera-ai/ui/icons/icon"
import { CheckIcon, ChevronDownIcon, CopyIcon, DownloadIcon } from "@namera-ai/ui/icons/set"
import { TextMorph } from "@namera-ai/ui/motion/text-morph"
import { useState } from "react"
import { copyPng, copySvg, download, svgToPng } from "./export.ts"

export interface AssetActionsProps {
  /** File name without extension, e.g. "namera-horizontal-light". */
  readonly name: string
  /** Builds the SVG on demand. */
  readonly svg: () => Promise<string> | string
  /** Width of the exported PNG in px. */
  readonly pngWidth: number
  /** Builds the PNG itself, for assets an SVG can't rasterise faithfully (artboards with WebGL). */
  readonly png?: () => Promise<Blob>
}

type Format = "svg" | "png"

/** Copy and Download menus for one brand asset, each offering SVG and PNG. */
export function AssetActions({ name, svg, pngWidth, png: buildPng }: AssetActionsProps) {
  const [copied, setCopied] = useState(false)
  const png = async () => (buildPng === undefined ? svgToPng(await svg(), pngWidth) : buildPng())

  const copy = async (format: Format) => {
    if (format === "svg") await copySvg(await svg())
    else await copyPng(png())
    setCopied(true)
    setTimeout(() => setCopied(false), 1400)
  }
  const save = async (format: Format) => download(format === "svg" ? await svg() : await png(), `${name}.${format}`)

  return (
    <div className="flex items-center gap-1">
      <Menu onAction={(value) => copy(value as Format)}>
        <MenuTrigger render={<Button variant="ghost" size="sm" />}>
          <Icon icon={copied ? CheckIcon : CopyIcon} size={14} className={copied ? "text-allow" : undefined} />
          <TextMorph>{copied ? "Copied" : "Copy"}</TextMorph>
          <Icon icon={ChevronDownIcon} size={12} className="text-fg-3" />
        </MenuTrigger>
        <MenuContent align="end">
          <FormatItems />
        </MenuContent>
      </Menu>
      <Menu onAction={(value) => save(value as Format)}>
        <MenuTrigger render={<Button variant="ghost" size="sm" />}>
          <Icon icon={DownloadIcon} size={14} />
          Download
          <Icon icon={ChevronDownIcon} size={12} className="text-fg-3" />
        </MenuTrigger>
        <MenuContent align="end">
          <FormatItems pngWidth={pngWidth} />
        </MenuContent>
      </Menu>
    </div>
  )
}

function FormatItems({ pngWidth }: { readonly pngWidth?: number }) {
  return (
    <>
      <MenuItem value="svg">
        <MenuItemIcon>
          <span className="font-mono text-[10px] text-fg-3">SVG</span>
        </MenuItemIcon>
        Vector
      </MenuItem>
      <MenuItem value="png">
        <MenuItemIcon>
          <span className="font-mono text-[10px] text-fg-3">PNG</span>
        </MenuItemIcon>
        {pngWidth === undefined ? "Image" : <span className="tabular-nums">Image · {pngWidth}px</span>}
      </MenuItem>
    </>
  )
}
