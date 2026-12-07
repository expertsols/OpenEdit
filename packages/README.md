# OpenEdit packages

Every published package is **standalone**: TipTap, ProseMirror, and OpenEdit internals are **bundled** into `dist/`.

| Package | Published runtime deps | Peer (host only) | Chrome |
| --- | --- | --- | --- |
| [`@openedit/core`](./core) | none | — | Headless engine |
| [`@openedit/html`](./html) | none | — | **Canonical** Standard HTML shell |
| [`@openedit/element`](./element) | none | — | Thin `<open-edit>` → HTML shell |
| [`@openedit/react`](./react) | none | `react`, `react-dom` | **Separate** React toolbar / mobile UI |
| [`@openedit/vue`](./vue) | none | `vue` | Thin adapter → HTML shell |
| [`@openedit/angular`](./angular) | none (stripped on publish) | `@angular/core` | Thin adapter → HTML shell |
| [`@openedit/svelte`](./svelte) | none | `svelte` | Thin adapter → HTML shell |

Angular’s source `package.json` may list `@openedit/html` for local builds; `scripts/strip-deps.mjs` clears runtime deps in the published `dist/package.json` because the engine is bundled.

Server stacks (Laravel, Rails, Express, Blazor, jQuery, Bootstrap) use `@openedit/html` / `openedit.js` — see [Supported frameworks](../docs/supported-frameworks.md).

## CDN / plain HTML

```html
<div id="editor"></div>
<script src="https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js"></script>
<script>
  OpenEdit.create({ element: '#editor', content: '<p>Hello</p>' });
</script>
```

## npm

```bash
npm i @openedit/html
# optional adapters:
npm i @openedit/react @openedit/vue @openedit/angular @openedit/svelte @openedit/element
```

## Build

```bash
npm run build:packages
```

Build outputs (`packages/*/dist`, `dist-browser/`) are gitignored; CI and release scripts produce them.
