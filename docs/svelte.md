# Svelte

## Install

```bash
npm install @openedit/svelte
```

## Use

```svelte
<script>
  import { OpenEdit } from '@openedit/svelte';
</script>

<OpenEdit content="<p>Hello Svelte</p>" theme="auto" on:change={(e) => console.log(e.detail.html)} />
```

Package: [`packages/svelte`](../packages/svelte).
