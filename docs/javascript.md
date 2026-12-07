# JavaScript

Same as [Standard HTML](./standard-html.md) — plain JS with `OpenEdit.create` or the CDN `openedit.js` global.

```html
<div id="editor"></div>
<script src="https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js"></script>
<script>
  OpenEdit.create({
    element: '#editor',
    content: '<p>Hello JavaScript</p>',
    theme: 'auto'
  });
</script>
```

Or modules:

```bash
npm install @openedit/html
```

```js
import { OpenEdit } from '@openedit/html';
OpenEdit.create({ element: '#editor', content: '<p>Hello</p>' });
```
