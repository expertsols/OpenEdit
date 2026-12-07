import type { Editor } from '@tiptap/core';
import type { OpenEditChange } from './editorTypes';

export function readChange(editor: Editor): OpenEditChange {
  return {
    json: editor.getJSON(),
    html: editor.getHTML(),
    text: editor.getText(),
  };
}
