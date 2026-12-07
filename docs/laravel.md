# Laravel

Use Vite (or CDN) with Blade. Same `@openedit/html` browser API.

## Vite

```bash
npm install @openedit/html
```

`resources/js/editor.js`:

```js
import { OpenEdit } from '@openedit/html';

document.addEventListener('DOMContentLoaded', () => {
  const el = document.querySelector('#editor');
  if (!el) return;
  window.__openedit = OpenEdit.create({
    element: el,
    content: el.dataset.content || '<p>Hello Laravel</p>',
    theme: 'auto',
  });
});
```

Blade:

```blade
@vite(['resources/js/editor.js'])
<div id="editor" data-content="{{ old('body', $post->body ?? '<p></p>') }}"></div>
```

## CDN (no Vite)

```blade
<div id="editor"></div>
<script src="https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js"></script>
<script>
  OpenEdit.create({ element: '#editor', content: '<p>Hello Laravel</p>' });
</script>
```
