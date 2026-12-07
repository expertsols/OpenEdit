import { afterEach, describe, expect, it } from 'vitest';
import { mountApi } from './helpers';

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

describe('API security and round-trips', () => {
  it('rejects javascript links from setJSON output HTML', () => {
    const mounted = mountApi('<p>Safe</p>');
    cleanups.push(mounted.cleanup);
    mounted.editor.setJSON({
      type: 'doc',
      content: [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Click',
              marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
            },
          ],
        },
      ],
    });
    const html = mounted.editor.getHTML();
    expect(html.toLowerCase()).not.toContain('javascript:');
  });

  it('rejects javascript image sources from setJSON', () => {
    const mounted = mountApi('<p></p>');
    cleanups.push(mounted.cleanup);
    mounted.editor.setJSON({
      type: 'doc',
      content: [
        {
          type: 'image',
          attrs: {
            src: 'javascript:alert(1)',
            alt: 'x',
          },
        },
      ],
    });
    expect(mounted.editor.getHTML().toLowerCase()).not.toContain('javascript:');
  });

  it('preserves semantic content through JSON and HTML round-trips', () => {
    const mounted = mountApi('<p></p>');
    cleanups.push(mounted.cleanup);
    const source = {
      type: 'doc',
      content: [
        {
          type: 'heading',
          attrs: { level: 2 },
          content: [{ type: 'text', text: 'Title' }],
        },
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'Bold', marks: [{ type: 'bold' }] },
            { type: 'text', text: ' ' },
            {
              type: 'text',
              text: 'link',
              marks: [{ type: 'link', attrs: { href: 'https://example.com' } }],
            },
          ],
        },
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [{ type: 'paragraph', content: [{ type: 'text', text: 'One' }] }],
            },
          ],
        },
        {
          type: 'blockquote',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Quote' }] }],
        },
      ],
    };
    mounted.editor.setJSON(source);
    const again = mountApi('<p></p>');
    cleanups.push(again.cleanup);
    again.editor.setHTML(mounted.editor.getHTML());
    expect(again.editor.getJSON().type).toBe('doc');
    expect(again.editor.getHTML()).toContain('<h2>');
    expect(again.editor.getHTML()).toContain('<strong>');
    expect(again.editor.getHTML()).toContain('href="https://example.com');
    expect(again.editor.getHTML()).toContain('<ul>');
    expect(again.editor.getHTML()).toContain('<blockquote>');
    expect(again.editor.getText()).toContain('Title');
  });
});

