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

export const meta = { description: "Pick an agent's colour: area, hue and alpha, hex, presets." }

const agentColors = ["#8f7dff", "#46d9c8", "#4aa3ff", "#3ddc97", "#f5b74e", "#ff6166"]

export default function ColorPickerDemo() {
  return (
    <div className="grid gap-6">
      <Preview>
        <div className="rounded-[20px] bg-ink-1 p-3.5 shadow-[inset_0_0_0_0.75px_var(--line-2),var(--shadow-lift-2)]">
          <ColorPicker aria-label="Agent colour" format="hex" defaultValue="#8f7dff">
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
              {agentColors.map((color) => <ColorPickerSwatchItem key={color} value={color} />)}
            </ColorPickerSwatches>
          </ColorPicker>
        </div>
      </Preview>
      <Preview label="Presets and channels">
        <ColorPicker aria-label="Label colour" space="srgb" format="hex" defaultValue="#4aa3ff">
          <ColorPickerSwatches aria-label="Presets">
            {agentColors.map((color) => <ColorPickerSwatchItem key={color} value={color} />)}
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
