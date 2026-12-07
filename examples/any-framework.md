# Any other framework (Svelte, Solid, WordPress admin UI, …)

## Install

```bash
npm install @openedit/html
```

## Mount pattern

1. Render an empty host node.
2. When the DOM is ready:

```js
import { OpenEdit } from '@openedit/html';

const editor = OpenEdit.create({
  element: '#editor',
  content: '<p>Hello OpenEdit</p>',
});
```

3. When the view goes away: `editor.destroy()`.

## CDN

```html
<script src="https://cdn.jsdelivr.net/npm/@openedit/html/openedit.js"></script>
<script>
  OpenEdit.create({ element: '#editor', content: '<p>Hello</p>' });
</script>
```

## Bare core (bring your own UI)

```bash
npm install @openedit/core
```

```ts
import { createOpenEdit } from '@openedit/core';

const editor = createOpenEdit({
  element: '#host',
  content: '<p>Hello</p>',
});
```
