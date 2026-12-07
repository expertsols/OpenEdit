import type { Editor } from '@tiptap/core';
import { createOpenEdit } from '@openedit/core';
import { createOpenEditEngine } from '@openedit/core';
import type { OpenEditJSON } from '@openedit/core';

export function mountEngine(content: string | OpenEditJSON = '<p>Hello OpenEdit</p>') {
  const element = document.createElement('div');
  document.body.appendChild(element);
  const editor = createOpenEditEngine({ element, content });
  return {
    editor,
    cleanup() {
      editor.destroy();
      element.remove();
    },
  };
}

export function mountApi(content: string | OpenEditJSON = '<p>Hello OpenEdit</p>') {
  const element = document.createElement('div');
  document.body.appendChild(element);
  const editor = createOpenEdit({ element, content });
  return {
    editor,
    element,
    cleanup() {
      editor.destroy();
      element.remove();
    },
  };
}

export function selectText(editor: Editor, from: number, to: number) {
  editor.commands.setTextSelection({ from, to });
}

