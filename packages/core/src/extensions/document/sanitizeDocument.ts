import type { JSONContent } from '@tiptap/core';
import type { OpenEditJSON } from '../../editor/editorTypes';
import { isSafeEmbedSrc, parseEmbedUrl } from '../../plugin/embeds/providers';
import { CALLOUT_VARIANTS, type CalloutVariant } from '../../plugin/callouts/calloutExtension';
import { isSafeImageSrc, isSafeUrl } from '../link/url';

function sanitizeMarks(marks: JSONContent['marks']): JSONContent['marks'] {
  if (!marks?.length) return marks;
  const next = marks
    .map((mark) => {
      if (mark.type !== 'link') return mark;
      const href = typeof mark.attrs?.href === 'string' ? mark.attrs.href : '';
      if (!isSafeUrl(href)) return null;
      return {
        ...mark,
        attrs: {
          ...mark.attrs,
          href,
          target: '_blank',
          rel: 'noopener noreferrer nofollow',
        },
      };
    })
    .filter((mark): mark is NonNullable<typeof mark> => mark !== null);
  return next.length > 0 ? next : undefined;
}

function sanitizeNode(node: JSONContent): JSONContent | null {
  if (node.type === 'image') {
    const src = typeof node.attrs?.src === 'string' ? node.attrs.src : '';
    if (!isSafeImageSrc(src)) return null;
    return {
      ...node,
      attrs: {
        ...node.attrs,
        src,
        alt: typeof node.attrs?.alt === 'string' ? node.attrs.alt : '',
      },
      marks: undefined,
      content: undefined,
    };
  }

  if (node.type === 'embed') {
    const src = typeof node.attrs?.src === 'string' ? node.attrs.src : '';
    if (!isSafeEmbedSrc(src)) return null;
    const parsed = parseEmbedUrl(src);
    if (!parsed) return null;
    return {
      type: 'embed',
      attrs: {
        src: parsed.src,
        provider: parsed.provider,
        title: typeof node.attrs?.title === 'string' ? node.attrs.title : parsed.title,
      },
    };
  }

  if (node.type === 'mention') {
    const id = typeof node.attrs?.id === 'string' ? node.attrs.id.trim() : '';
    const label =
      typeof node.attrs?.label === 'string' && node.attrs.label.trim()
        ? node.attrs.label.trim()
        : id;
    if (!id || id.length > 128 || label.length > 128) return null;
    return {
      type: 'mention',
      attrs: { id, label },
    };
  }

  if (node.type === 'callout') {
    const variant = CALLOUT_VARIANTS.includes(node.attrs?.variant as CalloutVariant)
      ? (node.attrs?.variant as CalloutVariant)
      : 'info';
    const content = (node.content ?? [])
      .map((child) => sanitizeNode(child))
      .filter((child): child is JSONContent => child !== null);
    return {
      type: 'callout',
      attrs: { variant },
      content: content.length > 0 ? content : [{ type: 'paragraph' }],
    };
  }

  const sanitized: JSONContent = {
    ...node,
    marks: sanitizeMarks(node.marks),
  };

  if (node.content) {
    sanitized.content = node.content
      .map((child) => sanitizeNode(child))
      .filter((child): child is JSONContent => child !== null);
  }

  return sanitized;
}

/** Strips unsafe links and image sources from structured editor JSON. */
export function sanitizeDocument(json: OpenEditJSON): OpenEditJSON {
  const root = sanitizeNode(json) ?? { type: 'doc', content: [{ type: 'paragraph' }] };
  if (root.type !== 'doc') {
    return { type: 'doc', content: [root] };
  }
  if (!root.content || root.content.length === 0) {
    return { type: 'doc', content: [{ type: 'paragraph' }] };
  }
  return root;
}
