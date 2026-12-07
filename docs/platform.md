# Library architecture

This repository is the **public OpenEdit library** for developers and contributors.

It is fully independent of any marketing website.

## What lives here

| Area | Purpose |
| --- | --- |
| `packages/*` | `@openedit/core`, `html`, `react`, `vue`, `angular` |
| `docs/` | Install / API / framework guides |
| `examples/` | Copy-paste demos |
| `dist-browser/openedit.js` | Standalone browser / CDN file |
| CI (`publish-cdn`) | npm → jsDelivr / unpkg |

## Local workflow

```bash
npm install
npm run build:browser
npm run example:hello
npm test
```

## CDN

```bash
npm run publish:cdn
```

Consumers load:

```html
<script src="https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js"></script>
```

Any product website is a separate project and must not be required to build, test, or publish this library.
