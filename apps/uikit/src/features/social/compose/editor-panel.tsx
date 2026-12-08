import { Chips, Choice, Group, GroupSwitch, Pair, Range, Row, Text, Toggle } from "../../editor/controls.tsx"
import { FieldPicker, ObjectPicker, SurfacePicker } from "./art-pickers.tsx"
import {
  type Composition,
  LAYOUTS,
  OBJECT_LAYOUTS,
  type Placement,
  type TextSettings,
  type UiSettings,
  withLayout
} from "./composition.ts"

const pct = (value: number) => `${Math.round(value)}%`
const times = (value: number) => `${value.toFixed(2)}×`
const deg = (value: number) => `${Math.round(value)}°`

/** Position and size sliders shared by every overlay. */
function PlacementControls(
  { at, onChange }: { readonly at: Placement; readonly onChange: (patch: Partial<Placement>) => void }
) {
  return (
    <Pair>
      <Range label="X" value={at.x} min={0} max={100} format={pct} onChange={(x) => onChange({ x })} />
      <Range label="Y" value={at.y} min={0} max={100} format={pct} onChange={(y) => onChange({ y })} />
      <Range
        label="Scale"
        value={at.scale}
        min={0.3}
        max={2.5}
        step={0.05}
        format={times}
        onChange={(scale) => onChange({ scale })}
      />
    </Pair>
  )
}

/** Every control for a composition, grouped and collapsible; each change is applied live. */
export function EditorPanel(
  { value, tall, onChange }: {
    readonly value: Composition
    /** The format is square or portrait; layouts place their UI for it. */
    readonly tall: boolean
    readonly onChange: (next: Composition) => void
  }
) {
  const { text, object, backdrop: bg, ui, layout } = value
  const setText = (patch: Partial<TextSettings>) => onChange({ ...value, text: { ...text, ...patch } })
  const setObject = (patch: Partial<Composition["object"]>) => onChange({ ...value, object: { ...object, ...patch } })
  const setBg = (patch: Partial<Composition["backdrop"]>) => onChange({ ...value, backdrop: { ...bg, ...patch } })
  const setUi = <K extends keyof UiSettings>(key: K, patch: Partial<UiSettings[K]>) =>
    onChange({ ...value, ui: { ...ui, [key]: { ...ui[key], ...patch } } })

  return (
    <div className="grid">
      <Group title="Layout">
        <Chips
          label="Layout"
          value={layout}
          options={LAYOUTS}
          onChange={(next) => onChange(withLayout(value, next, tall))}
        />
      </Group>

      <Group title="Text">
        {layout !== "person" && (
          <>
            <Toggle
              label={layout === "number" ? "Label over the figure" : "Eyebrow pill"}
              checked={text.eyebrowOn}
              onChange={(eyebrowOn) => setText({ eyebrowOn })}
            />
            {text.eyebrowOn && (
              <Text
                label="Eyebrow"
                value={text.eyebrow}
                onChange={(eyebrow) => setText({ eyebrow })}
              />
            )}
          </>
        )}
        {layout === "number" && <Text label="Figure" value={text.figure} onChange={(figure) => setText({ figure })} />}
        <Text
          label={layout === "person" ? "Name" : layout === "number" ? "Caption" : "Title"}
          value={text.title}
          multiline
          hint="New lines are kept. Wrap a word in *asterisks* for italic."
          onChange={(title) => setText({ title })}
        />
        <Text
          label={layout === "person" ? "Role" : "Subtitle"}
          value={text.subtitle}
          placeholder="None"
          onChange={(subtitle) => setText({ subtitle })}
        />
        {layout === "person" && (
          <Text
            label="Photo URL"
            value={text.avatar}
            placeholder="Empty shows the Namera mark"
            onChange={(avatar) => setText({ avatar })}
          />
        )}
        <Choice
          label="Font"
          value={text.font}
          options={[["serif", "Serif"], ["sans", "Sans"]]}
          onChange={(font) => setText({ font })}
        />
        <Choice
          label="Align"
          value={text.align}
          options={[["left", "Left"], ["center", "Center"], ["right", "Right"]]}
          onChange={(align) => setText({ align })}
        />
        <Range label="Size" value={text.size} min={28} max={140} onChange={(size) => setText({ size })} />
        <Pair>
          <Range
            label="Weight"
            value={text.weight}
            min={300}
            max={700}
            step={100}
            onChange={(weight) => setText({ weight })}
          />
          <Range
            label="Line height"
            value={text.leading}
            min={0.85}
            max={1.5}
            step={0.01}
            format={(v) => v.toFixed(2)}
            onChange={(leading) => setText({ leading })}
          />
          <Range
            label="Max width"
            value={text.width}
            min={20}
            max={95}
            format={pct}
            onChange={(width) => setText({ width })}
          />
          <Range
            label="Offset X"
            value={text.dx}
            min={-40}
            max={40}
            format={pct}
            onChange={(dx) => setText({ dx })}
          />
          <Range
            label="Offset Y"
            value={text.dy}
            min={-40}
            max={40}
            format={pct}
            onChange={(dy) => setText({ dy })}
          />
        </Pair>
        <Toggle label="Lit gradient" checked={text.lit} onChange={(lit) => setText({ lit })} />
      </Group>

      <Group title="Object" defaultOpen={OBJECT_LAYOUTS.includes(layout)}>
        {!OBJECT_LAYOUTS.includes(layout) && (
          <p className="m-0 text-[12px] leading-snug text-fg-4">
            Shown in the object left, object right and centered layouts.
          </p>
        )}
        <Row label="Object">
          <ObjectPicker value={object.id} onChange={(id) => setObject({ id })} />
        </Row>
        <Range
          label="Size"
          value={object.size}
          min={0.2}
          max={1.8}
          step={0.01}
          format={times}
          onChange={(size) => setObject({ size })}
        />
        <Pair>
          <Range
            label="Offset X"
            value={object.dx}
            min={-50}
            max={50}
            format={pct}
            onChange={(dx) => setObject({ dx })}
          />
          <Range
            label="Offset Y"
            value={object.dy}
            min={-50}
            max={50}
            format={pct}
            onChange={(dy) => setObject({ dy })}
          />
          <Range
            label="Rotate"
            value={object.rotate}
            min={-180}
            max={180}
            format={deg}
            onChange={(rotate) => setObject({ rotate })}
          />
          <Range
            label="Opacity"
            value={object.opacity}
            min={0}
            max={1}
            step={0.01}
            format={(v) => pct(v * 100)}
            onChange={(opacity) => setObject({ opacity })}
          />
        </Pair>
        <Toggle label="Crop off the edge" checked={object.bleed} onChange={(bleed) => setObject({ bleed })} />
        <Toggle label="Mirror" checked={object.mirror} onChange={(mirror) => setObject({ mirror })} />
      </Group>

      <Group title="Background">
        <Row label="Surface">
          <SurfacePicker value={bg.surface} onChange={(surface) => setBg({ surface })} />
        </Row>
        {bg.surface !== "" && (
          <Range
            label="Surface opacity"
            value={bg.surfaceOpacity}
            min={0}
            max={1}
            step={0.01}
            format={(v) => pct(v * 100)}
            onChange={(surfaceOpacity) => setBg({ surfaceOpacity })}
          />
        )}
        <Row label="Field">
          <FieldPicker value={bg.field} onChange={(field) => setBg({ field })} />
        </Row>
        <Pair>
          <Range
            label="Field opacity"
            value={bg.fieldOpacity}
            min={0}
            max={1}
            step={0.01}
            format={(v) => pct(v * 100)}
            onChange={(fieldOpacity) => setBg({ fieldOpacity })}
          />
          <Range
            label="Field scale"
            value={bg.fieldScale}
            min={1}
            max={3}
            step={0.01}
            format={times}
            onChange={(fieldScale) => setBg({ fieldScale })}
          />
          <Range
            label="Field X"
            value={bg.fieldX}
            min={0}
            max={100}
            format={pct}
            onChange={(fieldX) => setBg({ fieldX })}
          />
          <Range
            label="Field Y"
            value={bg.fieldY}
            min={0}
            max={100}
            format={pct}
            onChange={(fieldY) => setBg({ fieldY })}
          />
          <Range
            label="Depth blur"
            value={bg.blur}
            min={0}
            max={16}
            step={0.5}
            format={(v) => `${v}px`}
            onChange={(blur) => setBg({ blur })}
          />
          <Range
            label="Vignette"
            value={bg.vignette}
            min={0}
            max={1}
            step={0.01}
            format={(v) => pct(v * 100)}
            onChange={(vignette) => setBg({ vignette })}
          />
          <Range
            label="Grain"
            value={bg.grain}
            min={0}
            max={0.4}
            step={0.01}
            format={(v) => pct(v * 100)}
            onChange={(grain) => setBg({ grain })}
          />
          <Range
            label="Charcoal"
            value={bg.tone}
            min={0}
            max={14}
            step={0.5}
            format={(v) => `${v}%`}
            onChange={(tone) => setBg({ tone })}
          />
        </Pair>
        <Toggle label="Light beam" checked={bg.beam} onChange={(beam) => setBg({ beam })} />
        {bg.beam && (
          <Pair>
            <Range
              label="Beam angle"
              value={bg.beamAngle}
              min={-60}
              max={60}
              format={deg}
              onChange={(beamAngle) => setBg({ beamAngle })}
            />
            <Range
              label="Beam X"
              value={bg.beamX}
              min={0}
              max={100}
              format={pct}
              onChange={(beamX) => setBg({ beamX })}
            />
            <Range
              label="Beam strength"
              value={bg.beamStrength}
              min={0}
              max={1.5}
              step={0.01}
              format={(v) => pct(v * 100)}
              onChange={(beamStrength) => setBg({ beamStrength })}
            />
          </Pair>
        )}
        <Toggle label="Stepped hairlines" checked={bg.steps} onChange={(steps) => setBg({ steps })} />
      </Group>

      <div className="grid gap-1 border-t border-line-1 pt-5 pb-1">
        <span className="font-mono text-[11.5px] tracking-[0.06em] text-fg-1 uppercase">UI elements</span>
        <span className="text-[12px] leading-snug text-fg-4">Switch pieces on; each is placed by its centre.</span>
      </div>
      <Group
        title="Code card"
        defaultOpen={ui.code.on}
        aside={<GroupSwitch label="Show code card" checked={ui.code.on} onChange={(on) => setUi("code", { on })} />}
      >
        <Text label="File name" value={ui.code.file} onChange={(file) => setUi("code", { file })} />
        <Text label="Code" value={ui.code.text} multiline mono onChange={(code) => setUi("code", { text: code })} />
        <PlacementControls at={ui.code} onChange={(patch) => setUi("code", patch)} />
      </Group>
      <Group
        title="Diagram"
        defaultOpen={ui.diagram.on}
        aside={<GroupSwitch label="Show diagram" checked={ui.diagram.on} onChange={(on) => setUi("diagram", { on })} />}
      >
        <Text
          label="Nodes"
          value={ui.diagram.nodes}
          multiline
          hint="One box per line. Start a line with ~ to fade it."
          onChange={(nodes) => setUi("diagram", { nodes })}
        />
        <Choice
          label="Direction"
          value={ui.diagram.direction}
          options={[["column", "Down"], ["row", "Across"]]}
          onChange={(direction) => setUi("diagram", { direction })}
        />
        <PlacementControls at={ui.diagram} onChange={(patch) => setUi("diagram", patch)} />
      </Group>
      <Group
        title="Window"
        defaultOpen={ui.window.on}
        aside={<GroupSwitch label="Show window" checked={ui.window.on} onChange={(on) => setUi("window", { on })} />}
      >
        <Text label="Title" value={ui.window.title} onChange={(title) => setUi("window", { title })} />
        <Text
          label="Stats"
          value={ui.window.stats}
          multiline
          hint="One tile per line, as Label: value."
          onChange={(stats) => setUi("window", { stats })}
        />
        <PlacementControls at={ui.window} onChange={(patch) => setUi("window", patch)} />
      </Group>
      <Group
        title="Chips"
        defaultOpen={ui.chips.on}
        aside={<GroupSwitch label="Show chips" checked={ui.chips.on} onChange={(on) => setUi("chips", { on })} />}
      >
        <Text
          label="Chips"
          value={ui.chips.items}
          multiline
          hint="One chip per line."
          onChange={(items) => setUi("chips", { items })}
        />
        <Toggle label="Monospace" checked={ui.chips.mono} onChange={(mono) => setUi("chips", { mono })} />
        <PlacementControls at={ui.chips} onChange={(patch) => setUi("chips", patch)} />
      </Group>
      <Group
        title="Logo"
        defaultOpen={ui.logo.on}
        aside={<GroupSwitch label="Show logo" checked={ui.logo.on} onChange={(on) => setUi("logo", { on })} />}
      >
        <PlacementControls at={ui.logo} onChange={(patch) => setUi("logo", patch)} />
      </Group>
      <Group
        title="Footer"
        defaultOpen={ui.footer.on}
        aside={<GroupSwitch label="Show footer" checked={ui.footer.on} onChange={(on) => setUi("footer", { on })} />}
      >
        <Pair>
          <Text label="Left" value={ui.footer.left} onChange={(left) => setUi("footer", { left })} />
          <Text label="Right" value={ui.footer.right} onChange={(right) => setUi("footer", { right })} />
        </Pair>
      </Group>
    </div>
  )
}
