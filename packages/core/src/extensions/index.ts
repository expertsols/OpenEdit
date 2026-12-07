import type { Extensions } from '@tiptap/core';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Placeholder from '@tiptap/extension-placeholder';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import StarterKit from '@tiptap/starter-kit';
import type { ImageUploadHandler } from '../editor/editorTypes';
import { OpenEditClipboard } from './clipboard/clipboardExtension';
import { OpenEditImage } from './image/imageExtension';
import { readFileAsDataUrl } from './image/imageUpload';
import { isSafeUrl } from './link/url';

export type CreateExtensionsOptions = {
  placeholder?: string;
  imageUpload?: ImageUploadHandler;
  onError?: (error: Error) => void;
};

export function createExtensions(options: CreateExtensionsOptions = {}): Extensions {
  const placeholder = options.placeholder ?? 'Start writing...';

  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3] },
      link: {
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        defaultProtocol: 'https',
        enableClickSelection: true,
        HTMLAttributes: {
          rel: 'noopener noreferrer nofollow',
          target: '_blank',
        },
        isAllowedUri: (url) => isSafeUrl(url),
      },
    }),
    TextStyle,
    Color,
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({
      types: ['heading', 'paragraph'],
      alignments: ['left', 'center', 'right', 'justify'],
    }),
    Placeholder.configure({
      placeholder: ({ node }) => {
        if (node.type.name === 'heading') return 'Heading';
        if (node.type.name === 'codeBlock') return 'Write code...';
        return placeholder;
      },
    }),
    OpenEditImage,
    Table.configure({
      resizable: true,
      HTMLAttributes: { class: 'oe-table' },
    }),
    TableRow,
    TableHeader,
    TableCell,
    OpenEditClipboard.configure({
      imageUpload: options.imageUpload ?? readFileAsDataUrl,
      onError: options.onError ?? (() => undefined),
    }),
  ];
}
