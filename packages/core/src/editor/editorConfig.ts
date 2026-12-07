import { Editor, type Extensions } from '@tiptap/core';
import { resolveOpenEditPlugins } from '../plugin/resolvePlugins';
import type { ResolvedOpenEditPlugins } from '../plugin/types';
import { sanitizeHtml } from '../extensions/clipboard/sanitize';
import { sanitizeDocument } from '../extensions/document/sanitizeDocument';
import { resolveElement } from './resolveElement';
import type { OpenEditJSON, OpenEditOptions } from './editorTypes';
import { readChange } from './readChange';

export function editorAttributes(ariaLabel?: string): Record<string, string> {
  return {
    class: 'oe-prosemirror',
    'aria-label': ariaLabel ?? 'Rich text editor',
    'aria-multiline': 'true',
  };
}

export function prepareContent(content?: string | OpenEditJSON): string | OpenEditJSON {
  if (content == null || content === '') return '';
  if (typeof content === 'string') return sanitizeHtml(content);
  return sanitizeDocument(content);
}

export type CreateOpenEditEngineResult = {
  editor: Editor;
  resolved: ResolvedOpenEditPlugins;
};

/** Creates the Tiptap editor used by the framework-neutral OpenEdit core. */
export function createOpenEditEngine(options: OpenEditOptions = {}): Editor {
  return createOpenEditEngineWithPlugins(options).editor;
}

/** Same as createOpenEditEngine, but also returns the resolved plugin graph. */
export function createOpenEditEngineWithPlugins(
  options: OpenEditOptions = {},
  extras: import('../plugin/types').OpenEditPlugin[] = [],
): CreateOpenEditEngineResult {
  const element = resolveElement(options.element ?? null) ?? undefined;
  const resolved = resolveOpenEditPlugins(options, extras);
  const extensions: Extensions = resolved.extensions;

  const editor = new Editor({
    element: element ?? null,
    content: prepareContent(options.content),
    editable: options.editable ?? true,
    autofocus: options.autofocus ?? false,
    extensions,
    editorProps: {
      attributes: editorAttributes(options.ariaLabel),
    },
    onCreate: ({ editor: ed }) => {
      options.onChange?.(readChange(ed));
    },
    onUpdate: ({ editor: ed }) => {
      options.onChange?.(readChange(ed));
    },
  });

  return { editor, resolved };
}

export { sanitizeHtml };
