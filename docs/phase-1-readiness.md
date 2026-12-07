# Phase 1 commercial readiness

Tracking doc for shipping OpenEdit as a **production-ready Phase 1** product for commercial adopters (SaaS/CMS embedders). Goal: a mid-size team can drop OpenEdit in, wire upload + sanitize, pass a basic a11y review, and ship without custom engineering from us.

**Status legend**

| Status | Meaning |
| --- | --- |
| `todo` | Not started |
| `wip` | In progress |
| `blocked` | Waiting on decision/dependency |
| `done` | Complete and verified |
| `n/a` | Explicitly deferred or out of Phase 1 |

**Launch bar:** all **Must ship** items are `done`. Differentiator and packaging rows can lag if marked optional.

Last reviewed: 2026-12-07

---

## Summary scorecard

| Area | Owner | Status | Notes |
| --- | --- | --- | --- |
| Security baseline | | `done` | Docs, tests, sandbox, icon escape, SECURITY contact |
| API freeze + semver | | `done` | api.md freeze + RELEASES/CHANGELOG; A5 budget in CI |
| Accessibility | | `done` | H1–H5 complete; see [accessibility.md](./accessibility.md) |
| Mobile usable path | | `wip` | Desktop-first statement in README; M1–M3 still manual QA |
| Docs that close a deal | | `wip` | Security + image upload + plugins + dual-shell API; D4 migration remain |
| Shell hardening (existing features) | | `wip` | Link dialog + Preview/Print/HTML smoke; U6/U8 remain |
| CI smoke + release hygiene | | `done` | Lint/test/build + budget + audit + chrome smoke |
| Image upload adapter | | `done` | Contract + example adapter |
| Content policy / schema docs | | `todo` | Differentiator |
| Commercial packaging | | `todo` | If selling support/pro |

---

## 1. Must ship before launch

### 1.1 Security baseline

| ID | Task | Status | Owner | Done when |
| --- | --- | --- | --- | --- |
| S1 | Document paste/setHTML sanitize model for integrators | `done` | | [docs/security.md](./security.md) linked from README + [SECURITY.md](../SECURITY.md) |
| S2 | Audit allowlists: links, images, embeds (iframe sandbox) | `done` | | Policy in security.md; sandbox on embed iframes; url/embed/sanitize tests |
| S3 | CSP guidance (script-src, frame-src, img-src) | `done` | | Example CSP in [docs/security.md](./security.md) |
| S4 | Publish private vulnerability contact / GitHub private reporting | `done` | | [SECURITY.md](../SECURITY.md) — GitHub private advisories + ack SLA |
| S5 | Regression tests for XSS vectors (paste HTML, setHTML, embeds) | `done` | | Expanded clipboard/url/embed tests in CI |

### 1.2 API freeze + semver

| ID | Task | Status | Owner | Done when |
| --- | --- | --- | --- | --- |
| A1 | Freeze public surface: `create`, get/set HTML/JSON/text, destroy, events, plugins | `done` | | Documented in [api.md](./api.md) as “Phase 1 stable” |
| A2 | Semver policy (what is breaking vs additive) | `done` | | [RELEASES.md](./RELEASES.md) |
| A3 | Supported browsers matrix | `done` | | [browsers.md](./browsers.md) + CI Node 22 / jsdom note |
| A4 | Changelog process per release | `done` | | [CHANGELOG.md](../CHANGELOG.md) + RELEASES process |
| A5 | Bundle size budget for `openedit.js` (gzip) | `done` | | ≤ 250 KB gzip; `scripts/check-bundle-budget.mjs` in CI |

### 1.3 Accessibility

| ID | Task | Status | Owner | Done when |
| --- | --- | --- | --- | --- |
| H1 | Keyboard menubar (open, arrow, Esc) | `done` | | APG keyboard + [accessibility.md](./accessibility.md) checklist; `tests/menubar-a11y.test.ts` |
| H2 | Dialog focus trap + restore: Preview, Embed, Find/Replace | `done` | | `createFocusTrap` wired; Esc closes; focus returns to editor |
| H3 | Screen-reader labels on toolbar, status, dialogs | `done` | | Named regions/controls; NVDA/VoiceOver checklist in accessibility.md |
| H4 | Contrast check on light + dark themes | `done` | | AA tokens + pressed `on-primary`; `tests/contrast.test.ts` |
| H5 | Document known a11y gaps | `done` | | [browsers.md](./browsers.md) + [accessibility.md](./accessibility.md) |

### 1.4 Mobile usable path

| ID | Task | Status | Owner | Done when |
| --- | --- | --- | --- | --- |
| M1 | Touch toolbar / menubar usable at ≤768px | `todo` | | Demo usable on phone viewport |
| M2 | Preview / Find / Embed dialogs usable on small screens | `todo` | | No clipped actions |
| M3 | Image paste/drop + embeds don’t break layout on mobile | `todo` | | Manual QA on iOS Safari + Chrome Android |
| M4 | Either ship “mobile supported” or document “desktop-first” limits | `done` | | README: desktop-first with usable mobile toolbar |

### 1.5 Docs that close a deal

| ID | Task | Status | Owner | Done when |
| --- | --- | --- | --- | --- |
| D1 | Quick start stays accurate for CDN + npm | `todo` | | [quick-start.md](./quick-start.md) verified end-to-end |
| D2 | Security + production hosting (self-host vs CDN) | `done` | | [docs/security.md](./security.md) |
| D3 | Plugins guide complete for bundled plugins | `done` | | [plugins.md](./plugins.md) covers count, callouts, embeds, slash, find |
| D4 | Migration notes from TinyMCE / CKEditor / Quill | `todo` | | Feature mapping + “how to swap” |
| D5 | Framework recipes smoke-checked (HTML, React, Vue at minimum) | `todo` | | Each guide installs and mounts once |

### 1.6 Shell hardening (features already in product)

Treat these as **polish + bug-fix**, not greenfield.

| ID | Task | Status | Owner | Done when |
| --- | --- | --- | --- | --- |
| U1 | Rich ↔ HTML source round-trip (sanitize on return) | `done` | | `tests/shell-chrome.test.ts` |
| U2 | Preview dialog (header, ×, Close, Esc, backdrop) | `done` | | Focus trap + shell-chrome smoke |
| U3 | Print (iframe path, document-only) | `done` | | Iframe writer + shell-chrome smoke |
| U4 | Find & replace | `wip` | | Find / replace / replace-all paths |
| U5 | Image insert + upload contract documented | `done` | | [image-upload.md](./image-upload.md) + example adapter + HTML link dialog |
| U6 | Undo/redo across view modes and dialogs | `todo` | | No stuck undo stack after Preview/HTML |
| U7 | Live word/character count always visible | `done` | | Status bar; Tools menu item removed |
| U8 | Slash commands + @ mentions + callouts + embeds | `wip` | | Smoke on home demo |

### 1.7 CI smoke + release hygiene

| ID | Task | Status | Owner | Done when |
| --- | --- | --- | --- | --- |
| C1 | CI: unit tests for sanitize + plugin resolve | `done` | | Green on main (`npm test`) |
| C2 | CI: create / destroy / setHTML / getHTML smoke (jsdom or Playwright) | `done` | | Covered by vanilla/core tests in CI |
| C3 | CI: Preview open/close, Print frame write (no native dialog assert) | `done` | | `tests/shell-chrome.test.ts` |
| C4 | Tagged release checklist (build, sync vendor, changelog, CDN) | `done` | | [RELEASES.md](./RELEASES.md) |
| C5 | Vulnerability / dependency audit in CI | `done` | | `npm audit --audit-level=high` |

---

## 2. Phase 1 differentiators (pick 2–3)

Ship a focused set; mark the rest `n/a` for Phase 1.

| ID | Task | Priority | Status | Owner | Done when |
| --- | --- | --- | --- | --- | --- |
| X1 | Image upload adapter (presign / custom / data-URL fallback) | P0 | `done` | | Docs + [examples/image-upload-adapter.mjs](../examples/image-upload-adapter.mjs) |
| X2 | Content policy / schema (allowed tags/attrs) for CMS teams | P0 | `todo` | | Documented defaults + override hook |
| X3 | Output recipes (clean HTML + JSON) for Laravel/Rails/Node | P1 | `todo` | | Copy-paste examples |
| X4 | Word-count / limit hooks as public events or options | P1 | `todo` | | API + example |
| X5 | Theme tokens for host apps without forking CSS | P2 | `todo` | | CSS variables documented |

**Phase 1 choice (fill in):**

- [x] X1
- [ ] X2
- [ ] X3
- [ ] X4
- [ ] X5

---

## 3. Explicitly defer past Phase 1

Do not block launch on these:

- [ ] Real-time collaboration / comments
- [ ] AI writing assistants
- [ ] Mail-merge / templates engine
- [ ] Advanced table UX (Excel-class)
- [ ] Full media library / DAM
- [ ] PowerPaste-class paste fidelity
- [ ] Offline sync
- [ ] Full Tiny-style plugin marketplace

---

## 4. Commercial packaging (if selling)

Only required if the launch includes paid offers (support / pro / white-label).

| ID | Task | Status | Owner | Done when |
| --- | --- | --- | --- | --- |
| P1 | License story clear: MIT core vs paid extras | `todo` | | Website + README one-pager |
| P2 | Support tier (channel + response target) | `todo` | | Published |
| P3 | One production reference / case note | `todo` | | Public or sales-ready |
| P4 | Versioned npm + CDN + release signing/process | `todo` | | Repeatable release |
| P5 | Security contact + disclosure timeline | `todo` | | Matches S4 |

---

## 5. Launch checklist (gate)

All boxes must be checked to call Phase 1 **commercially ready**:

- [ ] All **Must ship** tables have no `todo` / `wip` / `blocked` (only `done` or justified `n/a`)
- [ ] At least **two** differentiators from §2 marked `done`
- [ ] Website demo uses the shipped `openedit.js` build
- [x] SECURITY.md contact is real (GitHub private vulnerability reporting)
- [x] CHANGELOG has a Phase 1 / `0.x` or `1.0.0` entry
- [ ] Soft-launch audience defined (who gets support tickets)

**Phase 1 ready?** `no` — update to `yes` when the gate passes.

---

## 6. How to use this doc

1. Assign **Owner** per row when work starts.
2. Flip **Status** as work moves; add a one-line **Notes** in the scorecard when blocked.
3. Prefer linking PRs next to IDs in commit/PR descriptions (`S2`, `H2`, …).
4. Re-review the scorecard weekly until launch.
5. After launch, archive completed rows or start `docs/phase-2-roadmap.md`.
