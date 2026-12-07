<script lang="ts">
  import { onMount, onDestroy, createEventDispatcher } from 'svelte';
  import { create, type OpenEditCreateOptions, type OpenEditInstance } from '@openedit/html';

  /** Thin Svelte adapter around `@openedit/html` (Standard HTML chrome). */
  export let content: OpenEditCreateOptions['content'] = '<p></p>';
  export let theme: OpenEditCreateOptions['theme'] = 'auto';
  export let placeholder: OpenEditCreateOptions['placeholder'] = undefined;
  export let editable: OpenEditCreateOptions['editable'] = true;
  export let imageUpload: OpenEditCreateOptions['imageUpload'] = undefined;
  export let plugins: OpenEditCreateOptions['plugins'] = undefined;

  const dispatch = createEventDispatcher<{
    change: { html: string; json: unknown; text: string };
    error: Error;
  }>();

  let host: HTMLDivElement;
  let editor: OpenEditInstance | null = null;

  onMount(() => {
    editor = create({
      element: host,
      content,
      theme,
      placeholder,
      editable,
      imageUpload,
      plugins,
      onChange: (change) => dispatch('change', change),
      onError: (error) => dispatch('error', error),
    });
  });

  onDestroy(() => {
    editor?.destroy();
    editor = null;
  });

  export function getHTML() {
    return editor?.getHTML() ?? '';
  }
  export function getJSON() {
    return editor?.getJSON();
  }
  export function getText() {
    return editor?.getText() ?? '';
  }
  export function setHTML(html: string) {
    editor?.setHTML(html);
  }
  export function clear() {
    editor?.clear();
  }
  export function focus(position: 'start' | 'end' | 'all' = 'end') {
    editor?.focus(position);
  }
  export function undo() {
    return editor?.undo() ?? false;
  }
  export function redo() {
    return editor?.redo() ?? false;
  }
</script>

<div class="openedit-svelte">
  <div bind:this={host}></div>
</div>
