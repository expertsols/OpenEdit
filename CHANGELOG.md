# Changelog

All notable changes to OpenEdit are documented here. Format based on [Keep a Changelog](https://keepachangelog.com/). Versioning follows the policy in [docs/RELEASES.md](./docs/RELEASES.md).

## [Unreleased]

### Added

- Dialog focus trap for Preview, Embed, and Find/Replace (`createFocusTrap`)
- Keyboard menubar navigation (arrows, Home/End, Esc) with roving tabindex
- Standard HTML link dialog (replaces `window.prompt`)
- Integrator docs: [security](./docs/security.md), [image upload](./docs/image-upload.md), [releases / semver](./docs/RELEASES.md), [accessibility](./docs/accessibility.md)
- Phase 1 commercial readiness tracker ([docs/phase-1-readiness.md](./docs/phase-1-readiness.md))
- Embed iframes use a restrictive `sandbox` attribute
- CI workflow: lint, test, build, gzip budget, production `npm audit`
- XSS / allowlist / menubar / contrast / shell-chrome regression coverage

### Changed

- Standard HTML Image command uses the configured `imageUpload` handler (same as paste/drop)
- Theme tokens adjusted so chrome pressed/hover states meet WCAG AA contrast
- Vue / Angular / Svelte / Element adapters: neutral empty defaults + more option pass-through
- Docs declare HTML vs React dual-shell model honestly
- `create.ts` split: `linkDialog`, `previewPrint`, `menubarKeyboard` modules

### Security

- Documented sanitize model, CSP examples, and vulnerability reporting path for integrators
- Escape suggest-list `icon` HTML like labels/details

## [0.1.0] - 2026-12-01

### Added

- Initial `@openedit/*` packages, Standard HTML shell, React/Vue/Angular/Svelte adapters
- Paste sanitization, link/image allowlists, tables, themes, plugin hooks
- Bundled plugins: character count, callouts, embeds, mentions, slash commands, find/replace
- File Preview and Print, Rich/HTML source view, live status-bar word count
