# Standard HTML

## Install

`@openedit/html` is **zero-dependency** (TipTap and styles are bundled).

```bash
npm install @openedit/html
```

Or use the CDN browser file (same build as npm `dist/openedit.js`) — no npm install required.
Publish with `npm run publish:cdn` (or the **Publish CDN** GitHub Action on release), then:

```html
<script src="https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js"></script>
```

Also on unpkg: `https://unpkg.com/@openedit/html@0.1.0/dist/openedit.js`.

## Use (module)

```html
<div id="editor"></div>
<script type="module">
  import { OpenEdit } from '@openedit/html';

  const editor = OpenEdit.create({
    element: '#editor',
    content: '<p>Hello OpenEdit</p>',
    theme: 'auto',
  });

  editor.on('change', ({ html, json, text }) => {
    console.log(html, json, text);
  });
</script>
```

## Use (script tag / CDN)

```html
<div id="editor"></div>
<script src="./node_modules/@openedit/html/dist/openedit.js"></script>
<script>
  const editor = OpenEdit.create({
    element: '#editor',
    content: '<p>Hello OpenEdit</p>',
  });
</script>
```

Local repo: `npm run build:browser` then open [`examples/hello.html`](../examples/hello.html).

## Interactive playground

```bash
npm run example:standard
```

## Tips

- Works next to Bootstrap/Tailwind — see [Bootstrap](./bootstrap.md).
- Call `editor.destroy()` when removing the page section.
