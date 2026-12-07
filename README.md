# OpenEdit

Open-source, mobile-first editing for the web.

[📖 Documentation](./docs/README.md)
[🧩 Supported frameworks](./docs/supported-frameworks.md)
[⚡ Quick start](./docs/quick-start.md)
[🔒 Security for integrators](./docs/security.md)
[🧪 Examples](./examples/README.md)

OpenEdit is a **temporary working name**. The permanent brand, domain, GitHub organization, and npm scope are not decided yet. This repository is an independent editor. It is not the unrelated [open-edit](https://github.com/cnagel08/open-edit) project, and it does not copy or fork that code.

The editor runs entirely in the browser. It does not need an account, an API key, a license server, or a network connection after its static assets have loaded.

## What you get

- A usable rich-text editor, not a contenteditable mock
- Paragraphs, headings, bold, italic, underline, strike, inline code, color, and highlight
- Alignment, lists, quotes, code blocks, and dividers
- Links, images, and tables
- Undo and redo
- Paste that keeps ordinary formatting and drops unsafe HTML
- Standard HTML menubar shell (`@openedit/html`) and a separate React toolbar/mobile chrome (`@openedit/react`)
- Light, dark, and automatic themes
- Live HTML, JSON, and plain-text output

**Mobile:** phone layouts are supported for the React chrome and the HTML shell’s responsive/`oe-mobile` path; treat Phase 1 as **desktop-first with a usable mobile toolbar**, not a full native-app editor. Details: [accessibility](./docs/accessibility.md) and [phase-1-readiness](./docs/phase-1-readiness.md).

Tiptap and ProseMirror own the document, transactions, selection, and browser editing behavior. OpenEdit owns the interface, mobile interaction, configuration, and the small public API.

## Install (standalone packages)

Each package **bundles** TipTap/ProseMirror. No TipTap install. No sibling `@openedit/*` required.

| Stack | Package | Extra deps |
| --- | --- | --- |
| Standard HTML / CDN | `npm i @openedit/html` | none |
| Core only | `npm i @openedit/core` | none |
| React / Next.js | `npm i @openedit/react` | peer: React |
| Vue 3 | `npm i @openedit/vue` | peer: Vue |
| Angular | `npm i @openedit/angular` | peer: Angular |

Plain HTML / CDN (zero npm packages):

```html
<div id="editor"></div>
<script src="https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js"></script>
<script>
  OpenEdit.create({ element: '#editor', content: '<p>Hello</p>' });
</script>
```

Package sources: [`packages/`](./packages/README.md).

## Scope

This repository is the **public editor library** only — packages, examples, install docs, tests, and CDN/npm publish. See [`docs/platform.md`](./docs/platform.md).

```bash
npm run build:browser   # → dist-browser/openedit.js
npm run publish:cdn     # publish @openedit/* to npm → jsDelivr / unpkg
```

## Start locally (editor playground)

```bash
npm install
npm run dev
```

Then open the printed local URL. `npm run build` builds all packages and the playground site to `dist/`.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the playground locally |
| `npm run build` / `build:packages` | Build `@openedit/*` packages + browser file |
| `npm run build:browser` | Build CDN/`file://` bundle → `dist-browser/openedit.js` |
| `npm run sync:browser` | Copy built `openedit.js` (+ gzip meta) to `dist-browser/` |
| `npm run publish:cdn` | Publish packages to npm for jsDelivr / unpkg |
| `npm run example:hello` | Build browser bundle and open the minimal HTML example |
| `npm run example:standard` | Open the Standard HTML playground |
| `npm run example:react` | Open the interactive React example |
| `npm run example:bootstrap` | Open the Bootstrap + OpenEdit example |
| `npm run test` | Run unit tests |
| `npm run lint` | Lint |
| `npm run typecheck` | Typecheck without emitting files |

### Docs and framework examples

- Docs hub: [`docs/README.md`](./docs/README.md)
- Support matrix: [`docs/supported-frameworks.md`](./docs/supported-frameworks.md)
- Copy-paste examples: [`examples/README.md`](./examples/README.md)

| Stack | Package | Example |
| --- | --- | --- |
| Standard HTML | `@openedit/html` | `examples/hello.html` · `examples/standard.html` |
| React | `@openedit/react` | `examples/react.tsx` |
| Bootstrap | `@openedit/html` | `examples/bootstrap.html` |
| Next.js | `@openedit/react` | `examples/nextjs/` |
| Vue 3 | `@openedit/vue` | `examples/vue/` |
| Angular | `@openedit/angular` | `examples/angular/` |
| Anything else | `@openedit/core` / `@openedit/html` | `examples/any-framework.md` |

## Use the React editor

```bash
npm install @openedit/react
```

```tsx
import { useRef } from 'react';
import { OpenEdit, type OpenEditHandle } from '@openedit/react';

export function Writer() {
  const ref = useRef<OpenEditHandle>(null);

  return (
    <>
      <OpenEdit
        ref={ref}
        content="<p>Hello OpenEdit</p>"
        theme="auto"
        placeholder="Start writing..."
        editable
        onChange={({ json, html, text }) => {
          console.log(json, html, text);
        }}
      />
      <button type="button" onClick={() => ref.current?.focus('end')}>
        Focus
      </button>
    </>
  );
}
```

`content` is the **initial** document. Later updates go through the ref API (`setJSON`, `setHTML`, `setText`) or by remounting with a new `key`. JSON is the structured document. HTML is an export format produced by the editor schema.

See `examples/react.tsx` (open with `npm run example:react`) for a full interactive React API demonstration. The hosted Playground is the live product demo and will later reuse the same example utilities.

## Use Standard HTML

```bash
npm install @openedit/html
```

```html
<div id="editor"></div>
<script type="module">
  import { OpenEdit } from '@openedit/html';
  OpenEdit.create({ element: '#editor', content: '<p>Hello</p>' });
</script>
```

CDN / single script (same file as `dist-browser/openedit.js` after `npm run build:browser`):

```html
<div id="editor"></div>
<script src="https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js"></script>
<script>
  const editor = OpenEdit.create({
    element: "#editor",
    content: "<p>Hello OpenEdit</p>",
  });

  editor.on("change", ({ html, json, text }) => {
    console.log(html, json, text);
  });

  editor.getHTML();
  editor.setJSON(editor.getJSON());
  editor.focus();
  editor.undo();
  editor.redo();
  editor.clear();
  editor.destroy();
</script>
```

`OpenEdit.create` accepts a DOM element or a CSS selector. It mounts the shared core plus a Standard HTML toolbar/shell (`ui: false` mounts the core surface only).

Interactive walkthrough: `examples/standard.html` (`npm run example:standard`).

## Framework-neutral core API

`createOpenEdit` is the shared engine used by both Standard HTML and React:

```ts
import { createOpenEdit } from '@openedit/core';

const editor = createOpenEdit({
  element: '#editor',
  content: '<p>Hello OpenEdit</p>',
  theme: 'light',
});

const onChange = ({ json }: { json: unknown }) => {
  console.log(json);
};

editor.on('change', onChange);
editor.off('change', onChange);

editor.getJSON();
editor.setJSON(editor.getJSON());
editor.getHTML();
editor.setHTML('<p>Replacement</p>');
editor.getText();
editor.setText('Plain text');
editor.focus();
editor.undo();
editor.redo();
editor.clear();
editor.destroy();
```

`setHTML` and `setJSON` sanitize untrusted content before it enters the document. `on('change', callback)` also returns an unsubscribe function.

### Which API is which

| API | Layer |
| --- | --- |
| `createOpenEdit(...)` | Framework-neutral core |
| `OpenEdit.create(...)` | Standard HTML / JavaScript integration |
| `<OpenEdit />` + ref handle | React integration |

Both first-class integrations use the same framework-neutral OpenEdit core. Next.js, Vue, Angular, and Bootstrap have **copy-paste examples** (see [`docs/supported-frameworks.md`](./docs/supported-frameworks.md)). Dedicated adapter packages can come later without changing the core.

## Images

There is no image host. A chosen file becomes a temporary data URL through `readFileAsDataUrl`. Pass your own handler when you have somewhere to store files:

```ts
type ImageUploadHandler = (file: File) => Promise<string>;
```

The handler must resolve with an `http`, `https`, or temporary image data URL. PNG, JPEG, GIF, and WebP files up to 5 MB are accepted by the default handler.

## Themes

Colors live in CSS custom properties (`--oe-bg`, `--oe-surface`, `--oe-border`, `--oe-text`, `--oe-muted`, `--oe-primary`, and the related tokens in `src/styles/theme.css`). Set `theme` to `light`, `dark`, or `auto`.

Editor styles are scoped under OpenEdit roots such as `.oe-shell`, `.oe-toolbar`, `.oe-button`, and `.oe-dialog`. The playground page styles live separately under `.demo`. Host apps can keep Bootstrap, Tailwind, or other frameworks without OpenEdit restyling their global `button` and `input` elements.

## Architecture

```text
        OpenEdit Core (createOpenEdit)
                 │
        Tiptap / ProseMirror
                 │
        ┌────────┴────────┐
  Standard HTML        React
  OpenEdit.create      <OpenEdit />
                 │
     Next.js / Vue / Angular / Bootstrap
     (copy-paste mounts over the same core)
```

Both first-class integrations use the same framework-neutral core. React does not own the document engine. There is one Tiptap/ProseMirror document model — not a second OpenEdit model. See [`docs/architecture.md`](./docs/architecture.md).

Do not add a second document model. Extend formatting with a Tiptap extension and keep product code in the UI and API layers.

## Current V1 limitations

- The React adapter ships the richest product UI (bubble menu, dialogs, mobile chrome). Standard HTML ships a practical toolbar/shell over the same core. Other frameworks use thin mount examples.
- Local images stay in the browser as temporary data URLs. There is no upload server.
- `content` is not a continuously controlled React prop.
- Dedicated npm adapter packages for Vue / Angular / Next.js are not published yet; copy-paste examples are in `examples/`.

V1 does not include collaboration, comments, accounts, AI, analytics, or cloud storage. Those can be added later at the edges without replacing the editor.

## Third-party software

The core distribution stays commercially usable. Important runtime dependencies:

| Package | Role | License |
| --- | --- | --- |
| `@tiptap/*` | Editor framework | MIT |
| ProseMirror (`prosemirror-*`, via `@tiptap/pm`) | Document model and editing | MIT |
| `linkifyjs` | Link detection inside Tiptap | MIT |
| `@floating-ui/dom` | Selection menu positioning | MIT |
| `react`, `react-dom` | Demo and React component | MIT |

Review the license before adding a dependency. Prefer MIT, Apache-2.0, or BSD. Do not add a proprietary runtime service.

## License

[MIT](LICENSE)
