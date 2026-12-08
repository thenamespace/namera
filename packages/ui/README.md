# @namera-ai/ui

Namera's internal design system. Private, not published: used by [`@namera-ai/web`](../../apps/web) and showcased by
[`@namera-ai/uikit`](../../apps/uikit). It holds the tokens, components and visual pieces every Namera interface builds
from. Black canvas, monochrome, colour only for state, rendered 3D objects for ideas. The
reference for the look is the v2 brand kit.

## Use it in an app

```css
/* app.css, the app's Tailwind v4 entry */
@import "@namera-ai/ui/styles.css";
@source "../src";
```

```tsx
import { Button } from "@namera-ai/ui/components/ui/button"
import { Mark } from "@namera-ai/ui/components/brand/mark"

<Button variant="primary">Grant access</Button>
```

The stylesheet brings Tailwind, the theme and the package's own class names. Load the fonts in the app: Geist,
Geist Mono, Inter and Instrument Serif are the free stand-ins; the licensed faces (Domaine Display, ABC Favorit,
Commit Mono) take over when present.

Imports are by subpath, like shadcn's `@/components/ui/*`. There is no root barrel, so an app that never shows a 3D
object never loads three.js.

## Layout

| Path                    | What it holds                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `src/styles/`           | `globals.css` (entry), `theme.css` (tokens), `utilities.css` (recipes), `base.css` |
| `src/lib/`              | Plain TypeScript helpers (`cn`, motion constants)                                  |
| `src/hooks/`            | React hooks shared by components                                                   |
| `src/components/ui/`    | Accessible components on ui-sdk, one per file, shadcn names                        |
| `src/components/brand/` | `Mark`, `Wordmark`, `Bars` and lockups                                             |
| `src/icons/`            | Hugeicons (free set) wrapper, the curated Namera icon set, custom glyphs           |
| `src/motion/`           | Motion presets, text morphing (torph), milestone light sweep (glimm)               |
| `src/surfaces/`         | Shader backgrounds (Paper shaders) tuned to the brand                              |
| `src/three/`            | The 3D studio, materials and objects (react-three-fiber)                           |
| `src/charts/`           | TanStack Charts presets                                                            |
| `src/forms/`            | TanStack Form wired to Effect Schema, and field components                         |
| `src/code/`             | Code blocks (shiki, Namera theme, magic move)                                      |
| `src/illustrations/`    | The site's scenes: permission layers, the iso machine, request flow, dev cards     |
| `src/assets/`           | Chain and protocol logos; `logos.ts` resolves them to URLs (Vite apps)             |

`src/lib`, `src/hooks` and `src/assets` are `.ts`; everything else is `.tsx` (the exports map relies on it).

## Rules

- **Tokens, not values.** Colours, radii, shadows, easings and durations come from `theme.css` (`bg-ink-2`,
  `text-fg-3`, `shadow-lift-2`, `ease-glide`, `duration-(--duration-base)`). Never `ease-in-out` or raw greys.
- **Colour means state.** `allow`, `deny`, `active`, `warn` report what happened. Tints are light in renders only.
- **Accessible first.** ui-sdk handles focus, keyboard and ARIA; keep its parts, give icon-only controls a label,
  and test behaviour that matters (keyboard, pending, validation) in `test/`.
- **Motion has a job.** Press: scale 0.97 in, spring out. Enter: `ease-glide`. Exit: fast `ease-exit`. Everything
  respects `prefers-reduced-motion`.
- **Libraries over hand-rolled code**: ui-sdk (`@ui-sdk/react`, Vercel), TanStack (Form, Table, Virtual, Hotkeys, Pacer, Charts), usehooks-ts,
  motion, torph, skullet, glimm, Paper shaders, shiki.

## Links

- [`@namera-ai/uikit`](../../apps/uikit): every component rendered live (`pnpm --filter @namera-ai/uikit dev`)

## License

[Apache-2.0](./LICENSE)
