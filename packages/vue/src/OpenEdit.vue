<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { create, type OpenEditCreateOptions, type OpenEditInstance } from '@openedit/html';

/**
 * Thin Vue adapter around `@openedit/html` (Standard HTML chrome).
 * For the React-first toolbar UI, use `@openedit/react` instead.
 */
const props = withDefaults(
  defineProps<{
    content?: OpenEditCreateOptions['content'];
    theme?: OpenEditCreateOptions['theme'];
    placeholder?: OpenEditCreateOptions['placeholder'];
    editable?: OpenEditCreateOptions['editable'];
    imageUpload?: OpenEditCreateOptions['imageUpload'];
    plugins?: OpenEditCreateOptions['plugins'];
  }>(),
  {
    content: '<p></p>',
    theme: 'auto',
    editable: true,
  },
);

const emit = defineEmits<{
  change: [payload: { html: string; json: unknown; text: string }];
  error: [error: Error];
}>();

const host = ref<HTMLElement | null>(null);
let editor: OpenEditInstance | null = null;

onMounted(() => {
  if (!host.value) return;
  editor = create({
    element: host.value,
    content: props.content,
    theme: props.theme,
    placeholder: props.placeholder,
    editable: props.editable,
    imageUpload: props.imageUpload,
    plugins: props.plugins,
    onChange: (change) => emit('change', change),
    onError: (error) => emit('error', error),
  });
});

onBeforeUnmount(() => {
  editor?.destroy();
  editor = null;
});

defineExpose({
  getHTML: () => editor?.getHTML() ?? '',
  getJSON: () => editor?.getJSON(),
  getText: () => editor?.getText() ?? '',
  setHTML: (html: string) => editor?.setHTML(html),
  setJSON: (json: Parameters<OpenEditInstance['setJSON']>[0]) => editor?.setJSON(json),
  clear: () => editor?.clear(),
  focus: (position?: 'start' | 'end' | 'all') => editor?.focus(position),
  undo: () => editor?.undo(),
  redo: () => editor?.redo(),
  destroy: () => {
    editor?.destroy();
    editor = null;
  },
  getEditor: () => editor?.getEditor(),
});
</script>

<template>
  <div class="openedit-vue">
    <div ref="host" />
  </div>
</template>
