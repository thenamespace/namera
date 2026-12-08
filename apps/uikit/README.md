# @namera-ai/uikit

The live showcase of [`@namera-ai/ui`](../../packages/ui): every token, component, icon, shader and 3D object,
rendered in the browser. Private, not published.

A Vite app with TanStack Router file-based routes. A page is a demo module at `src/demos/<section>/<slug>.tsx`,
served at `/<section>/<slug>`.

## Usage

```sh
pnpm --filter @namera-ai/uikit dev        # http://localhost:4000
pnpm --filter @namera-ai/uikit build
pnpm --filter @namera-ai/uikit typecheck
```

To show a new component, add a module under the matching section of `src/demos/` that default-exports the demo and
optionally exports `meta` (`title`, `description`). The catalog picks it up with `import.meta.glob`; no route to
register.

## License

[Apache-2.0](../../LICENSE)
