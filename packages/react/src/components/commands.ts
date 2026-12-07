import type { Editor } from '@tiptap/core';
import type { TextAlignValue } from './useEditorUi';

export const TEXT_COLORS: { label: string; value: string | null }[] = [
  { label: 'Default', value: null },
  { label: 'Slate', value: '#334155' },
  { label: 'Red', value: '#dc2626' },
  { label: 'Orange', value: '#ea580c' },
  { label: 'Green', value: '#15803d' },
  { label: 'Blue', value: '#1d4ed8' },
  { label: 'Purple', value: '#7e22ce' },
];

export const HIGHLIGHTS: { label: string; value: string | null }[] = [
  { label: 'None', value: null },
  { label: 'Yellow', value: '#fef08a' },
  { label: 'Green', value: '#bbf7d0' },
  { label: 'Blue', value: '#bfdbfe' },
  { label: 'Pink', value: '#fbcfe8' },
  { label: 'Orange', value: '#fed7aa' },
];

export function setBlock(editor: Editor, block: 'paragraph' | 1 | 2 | 3): void {
  const chain = editor.chain().focus();
  if (block === 'paragraph') chain.setParagraph().run();
  else chain.setHeading({ level: block }).run();
}

export function setAlign(editor: Editor, align: TextAlignValue): void {
  editor.chain().focus().setTextAlign(align).run();
}

export function clearFormatting(editor: Editor): void {
  editor.chain().focus().unsetAllMarks().clearNodes().run();
}

export function insertTable(editor: Editor): void {
  editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
}

export function insertDivider(editor: Editor): void {
  editor.chain().focus().setHorizontalRule().run();
}

export function toggleQuote(editor: Editor): void {
  editor.chain().focus().toggleBlockquote().run();
}

export function toggleCodeBlock(editor: Editor): void {
  editor.chain().focus().toggleCodeBlock().run();
}
