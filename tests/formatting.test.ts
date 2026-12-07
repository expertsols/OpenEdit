import { afterEach, describe, expect, it } from 'vitest';
import { clearFormatting } from '@openedit/react';
import { mountEngine, selectText } from './helpers';

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

function editorWithHello() {
  const mounted = mountEngine('<p>Hello</p>');
  cleanups.push(mounted.cleanup);
  selectText(mounted.editor, 1, 6);
  return mounted.editor;
}

describe('formatting', () => {
  it('toggles bold, italic, underline, and strike', () => {
    const editor = editorWithHello();
    editor.commands.toggleBold();
    expect(editor.getHTML()).toContain('<strong>Hello</strong>');
    editor.commands.toggleItalic();
    expect(editor.getHTML()).toContain('<em>');
    editor.commands.toggleUnderline();
    expect(editor.getHTML()).toContain('<u>');
    editor.commands.toggleStrike();
    expect(editor.getHTML()).toContain('<s>');
  });

  it('sets headings and returns to a paragraph', () => {
    const editor = editorWithHello();
    editor.commands.setHeading({ level: 1 });
    expect(editor.getHTML()).toContain('<h1>');
    editor.commands.setHeading({ level: 2 });
    expect(editor.getHTML()).toContain('<h2>');
    editor.commands.setHeading({ level: 3 });
    expect(editor.getHTML()).toContain('<h3>');
    editor.commands.setParagraph();
    expect(editor.getHTML()).toContain('<p>');
  });

  it('applies color, highlight, and clear formatting', () => {
    const editor = editorWithHello();
    editor.commands.setColor('#dc2626');
    expect(editor.getHTML()).toMatch(/color:\s*(#dc2626|rgb\(220,\s*38,\s*38\))/i);
    editor.commands.setHighlight({ color: '#fef08a' });
    expect(editor.getHTML()).toMatch(/background-color:\s*(#fef08a|rgb\(254,\s*240,\s*138\))/i);
    clearFormatting(editor);
    expect(editor.getHTML()).not.toMatch(/#dc2626|rgb\(220,\s*38,\s*38\)/i);
    expect(editor.getHTML()).not.toMatch(/#fef08a|rgb\(254,\s*240,\s*138\)/i);
  });

  it('sets text alignment', () => {
    const editor = editorWithHello();
    editor.commands.setTextAlign('center');
    expect(editor.getHTML()).toMatch(/text-align:\s*center/i);
    editor.commands.setTextAlign('right');
    expect(editor.getHTML()).toMatch(/text-align:\s*right/i);
    editor.commands.setTextAlign('justify');
    expect(editor.getHTML()).toMatch(/text-align:\s*justify/i);
    editor.commands.setTextAlign('left');
    expect(editor.getHTML()).toMatch(/text-align:\s*left/i);
  });

  it('creates lists and nested lists', () => {
    const mounted = mountEngine({
      type: 'doc',
      content: [
        {
          type: 'bulletList',
          content: [
            {
              type: 'listItem',
              content: [
                { type: 'paragraph', content: [{ type: 'text', text: 'One' }] },
                {
                  type: 'bulletList',
                  content: [
                    {
                      type: 'listItem',
                      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Nested' }] }],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    });
    cleanups.push(mounted.cleanup);
    expect(mounted.editor.getHTML()).toMatch(/<ul>[\s\S]*<ul>/);
    expect(mounted.editor.getHTML()).toContain('Nested');
    mounted.editor.commands.setContent('<p>Ordered</p>');
    mounted.editor.commands.selectAll();
    mounted.editor.commands.toggleOrderedList();
    expect(mounted.editor.getHTML()).toContain('<ol>');
  });

  it('creates and removes links, and rejects javascript urls', () => {
    const editor = editorWithHello();
    expect(editor.commands.setLink({ href: 'javascript:alert(1)' })).toBe(false);
    expect(editor.getHTML()).not.toContain('javascript:');
    expect(editor.commands.setLink({ href: 'https://example.com' })).toBe(true);
    expect(editor.getHTML()).toContain('href="https://example.com"');
    editor.commands.unsetLink();
    expect(editor.getHTML()).not.toContain('href=');
  });

  it('toggles blockquote, code block, divider, and inline code', () => {
    const editor = editorWithHello();
    editor.commands.toggleBlockquote();
    expect(editor.getHTML()).toContain('<blockquote>');
    editor.commands.toggleBlockquote();
    editor.commands.toggleCodeBlock();
    expect(editor.getHTML()).toContain('<pre>');
    editor.commands.toggleCodeBlock();
    selectText(editor, 1, 6);
    editor.commands.toggleCode();
    expect(editor.getHTML()).toContain('<code>');
    editor.commands.setTextSelection(editor.state.doc.content.size);
    editor.commands.setHorizontalRule();
    expect(editor.getHTML()).toContain('<hr');
  });
});

