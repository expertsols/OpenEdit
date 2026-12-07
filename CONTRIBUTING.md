# Contributing to OpenEdit

OpenEdit is a temporary working name. Keep new code independent of any host application, and do not copy the unrelated `open-edit` project.

## Setup

```bash
npm install
npm run dev
npm test
npm run lint
npm run typecheck
```

The playground must keep working with `npm run dev` and `npm run build`. There is no backend.

## Where code goes

| Area | Location |
| --- | --- |
| Document engine, sanitize, plugins, styles | `packages/core/src/` |
| Standard HTML / CDN shell (`OpenEdit.create`) | `packages/html/src/` |
| React UI (toolbar / bubble / mobile) | `packages/react/src/` |
| Thin Vue / Angular / Svelte / Element adapters | `packages/{vue,angular,svelte,element}/` |
| Playground + copy-paste demos | `examples/` |
| Integrator docs | `docs/` |

- Prefer configuring TipTap/ProseMirror over reimplementing editing behavior.
- Do not introduce a parallel document tree. JSON from the editor is the structured document.
- Built-in plugins (callouts, embeds, mentions, slash, find/replace, character count) live under `packages/core/src/plugin/`.

## Shell model

- **`@openedit/html`** is the canonical Standard HTML chrome (menubar, status bar, Preview/Print, Rich/HTML).
- **`@openedit/react`** is a separate React-first chrome over the same core engine.
- Vue / Angular / Svelte / Element wrap `@openedit/html` — they are thin adapters, not a second chrome.

## Dependencies

Before adding a package:

1. Check its license.
2. Prefer MIT, Apache-2.0, or BSD-compatible terms.
3. Skip it if the editor does not need it.
4. Mention important third-party packages in the README.
5. Do not add a proprietary service, telemetry, or account requirement.

## Out of Phase 1 scope

Do not add AI, real-time collaboration, comments, cloud storage, accounts, billing, analytics, or a hosted editor unless that scope has been explicitly opened.

## Checks

A change is ready when:

- `npm test` passes
- `npm run typecheck` passes
- `npm run lint` passes
- `npm run build` passes
- desktop and phone layouts still have no horizontal page scroll
- pasted HTML still cannot introduce scripts or `javascript:` URLs

## Releases

See [docs/RELEASES.md](./docs/RELEASES.md) for semver, changelog, bundle budget, and the tagged release checklist. Update [CHANGELOG.md](./CHANGELOG.md) for user-visible changes.

## What not to commit

Never commit secrets (`.env`, keys, credentials), `node_modules/`, or package `dist/` / `dist-browser/` build outputs. See `.gitignore`.
