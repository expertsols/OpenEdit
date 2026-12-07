# Vue 3

## Install

```bash
npm install @openedit/vue
```

## Use

```vue
<script setup lang="ts">
import { OpenEdit } from '@openedit/vue';
</script>

<template>
  <OpenEdit
    content="<p>Hello Vue</p>"
    theme="auto"
    @change="({ html }) => console.log(html)"
  />
</template>
```

Package: [`packages/vue`](../packages/vue).
