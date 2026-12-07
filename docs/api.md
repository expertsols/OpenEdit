# API

## Shell model (read this first)

| Package | Chrome | Notes |
| --- | --- | --- |
| `@openedit/html` | **Canonical** Standard HTML shell (menubar, status, Preview/Print, Rich/HTML) | Full `OpenEdit.create` options + instance API |
| `@openedit/react` | **Separate** React toolbar / bubble / mobile UI over the same core | Full React props; not identical chrome to HTML |
| `@openedit/vue` / `angular` / `svelte` / `element` | Thin adapters around `@openedit/html` | Pass-through props; expose common instance methods |

`@openedit/core` is the headless engine (`createOpenEdit`) without product chrome.

## Phase 1 stable

The create options and instance methods below are the **Phase 1 freeze** for `@openedit/html` / core. Additive options and plugin commands may appear in minor releases; renaming or removing these members is a breaking change (see [RELEASES.md](./RELEASES.md)).

TipTap/`getEditor()` internals are escape hatches, not a stable API.

## Create (`@openedit/html`)

```js
const editor = OpenEdit.create({
  element: '#editor', // HTMLElement or selector
  content: '<p>Hello</p>', // HTML string or JSON doc
  theme: 'auto', // 'light' | 'dark' | 'auto'
  placeholder: 'Write…',
  editable: true,
  ui: true, // false = core surface only (no menubar shell)
  branding: true, // status-bar wordmark; or { url }
  imageUpload: async (file) => url, // optional; default data-URL helper
  plugins: [], // optional OpenEditPlugin[]
  mentions: { items: async (q) => [] },
  slashCommands: { items: (q, editor) => [] },
  onChange({ html, json, text }) {},
  onError(error) {},
});
```

| Option | Description |
| --- | --- |
| `element` | Mount target (required for `@openedit/html`) |
| `content` | Initial HTML string or JSON doc |
| `theme` | `'light' \| 'dark' \| 'auto'` |
| `placeholder` | Empty-doc placeholder |
| `editable` | Read-only when `false` |
| `ui` | Standard HTML shell when `true` (default) |
| `branding` | Status-bar OpenEdit mark (`false` to hide) |
| `imageUpload` | `(file: File) => Promise<string>` — see [image-upload.md](./image-upload.md) |
| `plugins` | User plugins after built-ins |
| `mentions` / `slashCommands` | Configure bundled plugins when loaded |
| `onChange` | Fires on document changes |
| `onError` | Upload / validation failures |

## Instance methods

| Method | Description |
| --- | --- |
| `getHTML()` | Current HTML |
| `setHTML(html)` | Replace document from HTML (sanitized) |
| `getJSON()` | ProseMirror / TipTap JSON |
| `setJSON(json)` | Replace from JSON |
| `getText()` | Plain text |
| `setText(text)` | Replace from plain text |
| `focus(position?)` | `'start' \| 'end' \| 'all'` |
| `clear()` | Empty the document |
| `undo()` / `redo()` | History |
| `setEditable(bool)` | Toggle read-only |
| `isEditable()` | Current editable state |
| `isDestroyed()` | Whether `destroy()` ran |
| `on('change', cb)` | Subscribe; returns unsubscribe |
| `off('change', cb)` | Unsubscribe |
| `destroy()` | Tear down UI + editor |
| `runCommand(name, extras?)` | Plugin-registered command |
| `getPlugins()` | Loaded plugin name/version list |
| `getContributions()` | Menu/toolbar/command contributions |
| `getEditor()` | Underlying TipTap editor (advanced, unstable) |

Thin framework adapters expose the common getters/setters above; prefer `@openedit/html` when you need every option.

## Events

`change` payloads include `{ html, json, text }`.

## Security helpers (`@openedit/core`)

`sanitizeHtml`, `isSafeUrl`, `normalizeUrl`, `isSafeImageSrc`, `readFileAsDataUrl`, `createFocusTrap` — see [security.md](./security.md).

## Packages

| Package | Entry |
| --- | --- |
| `@openedit/html` | `OpenEdit.create` / `create` |
| `@openedit/react` | `<OpenEdit />` + ref handle |
| `@openedit/vue` | `<OpenEdit />` (HTML shell) |
| `@openedit/angular` | `<openedit-editor>` (HTML shell) |
| `@openedit/svelte` | `<OpenEdit />` (HTML shell) |
| `@openedit/element` | `<open-edit>` (HTML shell) |
| `@openedit/core` | `createOpenEdit` (headless host) |
