# Browsers & accessibility

## Browsers

OpenEdit targets current evergreen browsers:

- Chrome, Edge, Firefox, Safari (latest two stable versions)
- iOS Safari and Chrome for Android for the mobile toolbar path

CI runs unit tests on **Node 22 + jsdom** (not a full browser matrix). Manual QA before release should cover the evergreen desktop set above.

The standalone `openedit.js` build is an IIFE intended for `<script>` tags and CDN use. Module packages (`@openedit/html`, React, Vue, Angular) expect a modern bundler. Phase 1 gzip budget for `openedit.js`: **≤ 250 KB** (see [RELEASES.md](./RELEASES.md)).

## Accessibility

See the full checklist in [accessibility.md](./accessibility.md).

- Editable surface is a contenteditable ProseMirror view with keyboard shortcuts for common formatting
- Menubar supports arrow keys, Home/End, Enter/Space to open, and Esc to close (APG-style)
- Toolbar / status / dialogs expose accessible names; status and word count are live regions
- Modal dialogs (Preview, Embed, Find/Replace) trap Tab focus and restore focus to the editor on close
- Chrome themes target WCAG AA contrast for control text (light + dark)
- Prefer semantic HTML output (headings, lists, links) for screen-reader friendly content
- Use `editable: false` for read-only previews that should not trap editing keys

### Known gaps (Phase 1)

- Contenteditable document SR behavior beyond chrome (ProseMirror defaults)
- Table / image context bars on very small viewports (mobile readiness)
- Embed player a11y is owned by YouTube/Vimeo, not OpenEdit chrome

## Theming

`theme: 'light' | 'dark' | 'auto'` follows the page or system preference when `auto` is set.

## Reporting issues

File accessibility or browser bugs on the project GitHub repository with OS, browser version, and a minimal reproduction (Playground → Try it works well).
