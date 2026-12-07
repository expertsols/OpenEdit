<script setup lang="ts">
/**
 * Re-export of the published Vue package for local examples.
 * In your app: `import { OpenEdit } from '@openedit/vue'`
 */
import { OpenEdit } from '@openedit/vue';
</script>

<template>
  <OpenEdit v-bind="$attrs" />
</template>
