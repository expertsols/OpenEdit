# Releases

## Semver (Phase 1)

Packages share version `0.x` until the Phase 1 launch bar in [phase-1-readiness.md](./phase-1-readiness.md) is green, then move to `1.0.0`.

| Change | Version bump |
| --- | --- |
| Bug fix, docs, tests, internal refactor with same public behavior | Patch (`0.1.0` → `0.1.1`) |
| New optional option, plugin, or menu command; non-breaking API add | Minor (`0.1.0` → `0.2.0`) |
| Rename/remove public methods, change `sanitizeHtml` / URL allowlists in a breaking way, drop a supported browser | Major once at `1.x`; in `0.x` document as breaking in CHANGELOG and bump minor at minimum |

**Phase 1 stable surface** (do not break without a documented major/breaking note):

- `OpenEdit.create` / `createOpenEdit` options: `element`, `content`, `theme`, `placeholder`, `editable`, `imageUpload`, `plugins`, `onChange`, `onError`
- Instance: `getHTML` / `setHTML`, `getJSON` / `setJSON`, `getText` / `setText`, `focus`, `clear`, `undo` / `redo`, `setEditable` / `isEditable`, `on` / `off` (`change`), `destroy`, `runCommand`, `getPlugins`, `getEditor`
- Exported helpers: `sanitizeHtml`, URL/image safety helpers, `readFileAsDataUrl`

TipTap/`getEditor()` internals are **not** semver-guaranteed.

## Supported browsers

Match [browsers.md](./browsers.md): current evergreen Chrome, Edge, Firefox, Safari (latest two stables), plus iOS Safari / Chrome Android for the mobile toolbar path. CI runs on Node 22 + jsdom (not a browser matrix).

## Bundle budget

`dist-browser/openedit.js` gzip size must stay **≤ 250 KB** (Phase 1 budget). `npm run build:browser` / `sync:browser` writes `dist-browser/openedit.meta.json` with `gzipBytes`. CI fails if the budget is exceeded.

## Changelog

Every tagged release updates [CHANGELOG.md](../CHANGELOG.md) under Keep a Changelog headings (`Added` / `Changed` / `Fixed` / `Security`).

## Tagged release checklist

1. `npm test` && `npm run lint` && `npm run typecheck`
2. `npm run build:packages` (syncs `dist-browser/`)
3. Confirm `openedit.meta.json` gzip under budget
4. Update `CHANGELOG.md` for the version
5. Bump package versions in workspaces if needed
6. Tag `vX.Y.Z` and publish npm (`npm run publish:cdn` or per-package publish)
7. Sync marketing-site vendor copy of `openedit.js` if the website pins a file
8. Spot-check CDN URL with the pinned version

## Dependency audit

CI runs `npm audit --omit=dev --audit-level=high` (published runtime graph). Fix or document exceptions before tagging. Dev-only tooling advisories (Vite/Vitest) are tracked separately and should not block library consumers.
