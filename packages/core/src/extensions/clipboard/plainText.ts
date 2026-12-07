import type { Editor } from '@tiptap/core';

/** Inserts clipboard text as paragraphs, without interpreting it as HTML. */
export function insertPlainText(editor: Editor, text: string): boolean {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  return editor.commands.insertContent(
    lines.map((line) => ({
      type: 'paragraph',
      content: line ? [{ type: 'text', text: line }] : [],
    })),
  );
}
