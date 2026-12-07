import { Extension, type Editor } from '@tiptap/core';
import { Plugin } from '@tiptap/pm/state';
import type { EditorView } from '@tiptap/pm/view';
import type { ImageUploadHandler } from '../../editor/editorTypes';
import { isSafeImageSrc } from '../link/url';
import { readFileAsDataUrl } from '../image/imageUpload';
import { insertPlainText } from './plainText';
import { sanitizeHtml } from './sanitize';

type ClipboardOptions = {
  imageUpload: ImageUploadHandler;
  onError: (error: Error) => void;
};

function imageFiles(list: FileList | null | undefined): File[] {
  return [...(list ?? [])].filter((file) => file.type.startsWith('image/'));
}

async function insertImageFiles(
  editor: Editor,
  files: File[],
  upload: ImageUploadHandler,
  onError: (error: Error) => void,
  position?: number,
): Promise<void> {
  for (const file of files) {
    try {
      const src = await upload(file);
      if (!isSafeImageSrc(src)) throw new Error('Could not use that image.');
      const content = {
        type: 'image',
        attrs: {
          src,
          alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          align: 'center',
        },
      };
      const chain = editor.chain().focus();
      if (position == null) chain.insertContent(content).run();
      else chain.insertContentAt(position, content).run();
    } catch (error) {
      onError(error instanceof Error ? error : new Error('Could not insert that image.'));
    }
  }
}

function wantsPlainText(event: ClipboardEvent): boolean {
  const modifier = event as ClipboardEvent & { shiftKey?: boolean };
  if (modifier.shiftKey) return true;
  const html = event.clipboardData?.getData('text/html') ?? '';
  const text = event.clipboardData?.getData('text/plain') ?? '';
  return html.trim() === '' && text !== '';
}

function handlePaste(
  view: EditorView,
  event: ClipboardEvent,
  editor: Editor,
  options: ClipboardOptions,
): boolean {
  const files = imageFiles(event.clipboardData?.files);
  if (files.length > 0) {
    event.preventDefault();
    const position = view.state.selection.from;
    void insertImageFiles(editor, files, options.imageUpload, options.onError, position);
    return true;
  }

  if (wantsPlainText(event)) {
    const text = event.clipboardData?.getData('text/plain') ?? '';
    event.preventDefault();
    insertPlainText(editor, text);
    return true;
  }

  return false;
}

function handleDrop(view: EditorView, event: DragEvent, editor: Editor, options: ClipboardOptions): boolean {
  const files = imageFiles(event.dataTransfer?.files);
  if (files.length === 0) return false;
  event.preventDefault();
  const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
  void insertImageFiles(editor, files, options.imageUpload, options.onError, coords?.pos);
  return true;
}

export const OpenEditClipboard = Extension.create<ClipboardOptions>({
  name: 'openEditClipboard',
  addOptions() {
    return {
      imageUpload: readFileAsDataUrl,
      onError: () => undefined,
    };
  },
  transformPastedHTML(html) {
    return sanitizeHtml(html);
  },
  addProseMirrorPlugins() {
    const options = this.options;
    const editor = this.editor;
    return [
      new Plugin({
        props: {
          handlePaste: (view, event) => handlePaste(view, event, editor, options),
          handleDrop: (view, event) => handleDrop(view, event, editor, options),
        },
      }),
    ];
  },
});
