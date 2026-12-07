# Web Components

## Install

```bash
npm install @openedit/element
```

Or CDN:

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@openedit/element@0.1.0/dist/openedit-element.js"></script>
```

## Use

```html
<open-edit content="<p>Hello Web Components</p>" theme="auto"></open-edit>
<script type="module">
  import '@openedit/element';
  document.querySelector('open-edit').addEventListener('openedit-change', (e) => {
    console.log(e.detail.html);
  });
</script>
```

Package: [`packages/element`](../packages/element).
