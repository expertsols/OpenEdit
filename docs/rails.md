# Rails

## Importmap / Propshaft (CDN-friendly)

In the layout:

```erb
<%= javascript_include_tag "https://cdn.jsdelivr.net/npm/@openedit/html@0.1.0/dist/openedit.js", defer: true %>
```

View:

```erb
<div id="editor"></div>
<script>
  document.addEventListener('DOMContentLoaded', () => {
    OpenEdit.create({
      element: '#editor',
      content: '<p>Hello Rails</p>',
      theme: 'auto'
    });
  });
</script>
```

## jsbundling-rails / Vite Rails

```bash
npm install @openedit/html
```

```js
import { OpenEdit } from '@openedit/html';

OpenEdit.create({ element: '#editor', content: '<p>Hello Rails</p>' });
```
