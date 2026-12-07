import type { Editor } from '@tiptap/core';
import { useEditorState } from '@tiptap/react';

export type TextAlignValue = 'left' | 'center' | 'right' | 'justify';

export type EditorUiState = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  code: boolean;
  paragraph: boolean;
  h1: boolean;
  h2: boolean;
  h3: boolean;
  bullet: boolean;
  ordered: boolean;
  quote: boolean;
  codeBlock: boolean;
  link: boolean;
  align: TextAlignValue;
  canUndo: boolean;
  canRedo: boolean;
  inTable: boolean;
  image: boolean;
  canSink: boolean;
  canLift: boolean;
  linkHref: string;
  imageAlt: string;
  imageSrc: string;
  imageAlign: string;
  imageWidth: number | null;
};

export function selectEditorUi(editor: Editor): EditorUiState {
  const align = (['center', 'right', 'justify'] as const).find((value) => editor.isActive({ textAlign: value })) ?? 'left';
  const imageAttrs = editor.getAttributes('image');
  const width = imageAttrs.width;
  return {
    bold: editor.isActive('bold'),
    italic: editor.isActive('italic'),
    underline: editor.isActive('underline'),
    strike: editor.isActive('strike'),
    code: editor.isActive('code'),
    paragraph: editor.isActive('paragraph'),
    h1: editor.isActive('heading', { level: 1 }),
    h2: editor.isActive('heading', { level: 2 }),
    h3: editor.isActive('heading', { level: 3 }),
    bullet: editor.isActive('bulletList'),
    ordered: editor.isActive('orderedList'),
    quote: editor.isActive('blockquote'),
    codeBlock: editor.isActive('codeBlock'),
    link: editor.isActive('link'),
    align,
    canUndo: editor.can().undo(),
    canRedo: editor.can().redo(),
    inTable: editor.isActive('table'),
    image: editor.isActive('image'),
    canSink: editor.can().sinkListItem('listItem'),
    canLift: editor.can().liftListItem('listItem'),
    linkHref: String(editor.getAttributes('link').href ?? ''),
    imageAlt: String(imageAttrs.alt ?? ''),
    imageSrc: String(imageAttrs.src ?? ''),
    imageAlign: String(imageAttrs.align ?? 'center'),
    imageWidth: typeof width === 'number' ? width : null,
  };
}

export const EMPTY_EDITOR_UI: EditorUiState = {
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  code: false,
  paragraph: true,
  h1: false,
  h2: false,
  h3: false,
  bullet: false,
  ordered: false,
  quote: false,
  codeBlock: false,
  link: false,
  align: 'left',
  canUndo: false,
  canRedo: false,
  inTable: false,
  image: false,
  canSink: false,
  canLift: false,
  linkHref: '',
  imageAlt: '',
  imageSrc: '',
  imageAlign: 'center',
  imageWidth: null,
};

export function useEditorUi(editor: Editor | null): EditorUiState {
  return (
    useEditorState({
      editor,
      selector: ({ editor: current }) => (current ? selectEditorUi(current) : EMPTY_EDITOR_UI),
    }) ?? EMPTY_EDITOR_UI
  );
}
