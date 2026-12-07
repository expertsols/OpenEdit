# Bootstrap

Use `@openedit/html` inside a Bootstrap layout. No Bootstrap-specific package — OpenEdit styles are scoped under `.oe-*`.

## Install

```bash
npm install @openedit/html
```

## Use

```html
<div class="card">
  <div class="card-body">
    <div id="editor"></div>
  </div>
</div>
<script type="module">
  import { OpenEdit } from '@openedit/html';
  OpenEdit.create({
    element: '#editor',
    content: '<p>Hello Bootstrap</p>',
  });
</script>
```

Example: `npm run example:bootstrap`
