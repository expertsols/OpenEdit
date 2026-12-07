import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { afterEach, describe, expect, it } from 'vitest';
import { Callout } from './calloutExtension';

describe('Callout commands', () => {
  let editor: Editor;

  afterEach(() => {
    editor?.destroy();
  });

  function mount(content = '<p></p>') {
    editor = new Editor({
      element: document.createElement('div'),
      extensions: [StarterKit, Callout],
      content,
    });
    return editor;
  }

  it('inserts a callout with setCallout on an empty caret', () => {
    const ed = mount('<p></p>');
    const ok = ed.chain().focus('end').setCallout({ variant: 'warning' }).run();
    expect(ok).toBe(true);
    expect(ed.isActive('callout')).toBe(true);
    const html = ed.getHTML();
    expect(html).toContain('data-oe-callout="warning"');
    expect(html).toContain('oe-callout');
  });

  it('updates variant when already inside a callout', () => {
    const ed = mount('<aside data-oe-callout="info"><p>Hi</p></aside>');
    ed.commands.focus('end');
    expect(ed.isActive('callout')).toBe(true);
    ed.chain().focus().setCallout({ variant: 'danger' }).run();
    expect(ed.getHTML()).toContain('data-oe-callout="danger"');
  });

  it('wraps a selected paragraph via toggleCallout', () => {
    const ed = mount('<p>Hello callout</p>');
    ed.chain().focus().selectAll().toggleCallout({ variant: 'info' }).run();
    expect(ed.getHTML()).toContain('data-oe-callout="info"');
    expect(ed.getHTML()).toContain('Hello callout');
  });
});
