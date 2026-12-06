import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerChannelInput,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem
} from "@namera-ai/ui/components/ui/color-picker"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = { description: "Picks a colour by area, hue and alpha, hex value or preset swatches." }

const presets = ["#8f7dff", "#46d9c8", "#4aa3ff", "#3ddc97", "#f5b74e", "#ff6166"]

export default function ColorPickerDemo() {
  return (
    <div className="grid gap-16">
      <Preview>
        <div className="rounded-2xl bg-ink-0 p-3.5 shadow-[inset_0_0_0_1px_var(--line-2)]">
          <ColorPicker aria-label="Colour" format="hex" defaultValue="#8f7dff">
            <ColorPickerArea>
              <ColorPickerAreaThumb />
            </ColorPickerArea>
            <ColorPickerSlider channel="hue">
              <ColorPickerSliderThumb />
            </ColorPickerSlider>
            <ColorPickerSlider channel="alpha">
              <ColorPickerSliderThumb />
            </ColorPickerSlider>
            <div className="flex items-center gap-2">
              <ColorPickerSwatch />
              <ColorPickerInput aria-label="Hex" />
              <ColorPickerEyeDropper aria-label="Pick from screen" />
            </div>
            <ColorPickerSwatches aria-label="Presets">
              {presets.map((color) => <ColorPickerSwatchItem key={color} value={color} />)}
            </ColorPickerSwatches>
          </ColorPicker>
        </div>
      </Preview>
      <Preview label="Presets and channels">
        <ColorPicker aria-label="Label colour" space="srgb" format="hex" defaultValue="#4aa3ff">
          <ColorPickerSwatches aria-label="Presets">
            {presets.map((color) => <ColorPickerSwatchItem key={color} value={color} />)}
          </ColorPickerSwatches>
          <div className="flex items-center gap-2">
            <ColorPickerChannelInput channel="red" />
            <ColorPickerChannelInput channel="green" />
            <ColorPickerChannelInput channel="blue" />
          </div>
        </ColorPicker>
      </Preview>
    </div>
  )
}
