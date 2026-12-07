# Quick start

Pick your stack. Every path uses the same document engine.

## Standard HTML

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

CDN: see [Standard HTML](./standard-html.md).

## React / Next.js

```bash
npm install @openedit/react
```

```tsx
import { OpenEdit } from '@openedit/react';

export function Page() {
  return <OpenEdit content="<p>Hello</p>" theme="auto" />;
}
```

## Vue 3

```bash
npm install @openedit/vue
```

```vue
<script setup>
import { OpenEdit } from '@openedit/vue';
</script>
<template>
  <OpenEdit content="<p>Hello</p>" />
</template>
```

## Angular

```bash
npm install @openedit/angular
```

```ts
import { OpenEditComponent } from '@openedit/angular';
```

```html
<openedit-editor content="<p>Hello</p>" />
```

## Svelte

```bash
npm install @openedit/svelte
```

```svelte
<script>
  import { OpenEdit } from '@openedit/svelte';
</script>
<OpenEdit content="<p>Hello</p>" />
```

## Web Components

```bash
npm install @openedit/element
```

```html
<script type="module" src="@openedit/element"></script>
<open-edit content="<p>Hello</p>"></open-edit>
```

## jQuery / Laravel / Rails / Express / Blazor / Bootstrap

Same browser API as Standard HTML — see [Supported frameworks](./supported-frameworks.md).

## Core only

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
