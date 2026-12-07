import Image from '@tiptap/extension-image';
import { isSafeImageSrc } from '../link/url';

export type ImageAlign = 'left' | 'center' | 'right';

export const OpenEditImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      src: {
        default: null,
        parseHTML: (element: HTMLElement) => {
          const src = element.getAttribute('src');
          return src && isSafeImageSrc(src) ? src : null;
        },
      },
      align: {
        default: 'center',
        parseHTML: (element: HTMLElement) => element.getAttribute('data-align') ?? 'center',
        renderHTML: (attributes: { align?: string | null }) => ({
          'data-align': attributes.align || 'center',
        }),
      },
    };
  },
  addCommands() {
    return {
      ...this.parent?.(),
      setImage:
        (options) =>
        ({ commands }) => {
          if (!options?.src || !isSafeImageSrc(options.src)) return false;
          return commands.insertContent({
            type: this.name,
            attrs: options,
          });
        },
    };
  },
}).configure({
  inline: false,
  allowBase64: true,
  HTMLAttributes: {
    class: 'oe-image',
  },
  resize: {
    enabled: true,
    directions: ['bottom-right'],
    minWidth: 80,
    alwaysPreserveAspectRatio: true,
  },
});
