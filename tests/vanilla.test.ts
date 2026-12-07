import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { create, OpenEdit } from '@openedit/html';

const cleanups: Array<() => void> = [];
const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');

afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup());
});

function mountVanilla(content = '<p>Hello Vanilla</p>', ui = true) {
  const element = document.createElement('div');
  document.body.appendChild(element);
  const editor = create({ element, content, ui });
  return {
    editor,
    element,
    cleanup() {
      if (!editor.isDestroyed()) editor.destroy();
      element.remove();
    },
  };
}

describe('vanilla OpenEdit.create', () => {
  it('initializes from a DOM element with UI', () => {
    const mounted = mountVanilla();
    cleanups.push(mounted.cleanup);
    expect(mounted.element.querySelector('.oe-shell')).toBeTruthy();
    expect(mounted.element.querySelector('.oe-prosemirror')).toBeTruthy();
    expect(mounted.editor.getText()).toContain('Hello Vanilla');
    expect(mounted.element.querySelector('[aria-label="Bold"]')).toBeTruthy();
  });

  it('initializes from a CSS selector', () => {
    const element = document.createElement('div');
    element.id = 'vanilla-selector';
    document.body.appendChild(element);
    const editor = OpenEdit.create({
      element: '#vanilla-selector',
      content: '<p>From selector</p>',
    });
    cleanups.push(() => {
      editor.destroy();
      element.remove();
    });
    expect(editor.getHTML()).toContain('From selector');
  });

  it('reads and changes content and emits change events', () => {
    const mounted = mountVanilla('<p>Start</p>');
    cleanups.push(mounted.cleanup);
    const seen: string[] = [];
    mounted.editor.on('change', (change) => seen.push(change.text));
    mounted.editor.setHTML('<p>Changed</p>');
    expect(mounted.editor.getText()).toContain('Changed');
    expect(mounted.editor.getJSON().type).toBe('doc');
    expect(seen.some((text) => text.includes('Changed'))).toBe(true);
  });

  it('supports multiple editors and destroy cleanup', () => {
    const a = mountVanilla('<p>A</p>');
    const b = mountVanilla('<p>B</p>');
    cleanups.push(a.cleanup, b.cleanup);
    a.editor.setHTML('<p>Alpha</p>');
    b.editor.setHTML('<p>Bravo</p>');
    expect(a.editor.getText()).toContain('Alpha');
    expect(b.editor.getText()).toContain('Bravo');

    a.editor.destroy();
    expect(a.editor.isDestroyed()).toBe(true);
    expect(a.element.querySelector('.oe-shell')).toBeNull();
    expect(b.editor.isDestroyed()).toBe(false);
    expect(b.element.querySelector('.oe-prosemirror')).toBeTruthy();
  });

  it('can mount core-only without the Vanilla UI shell', () => {
    const mounted = mountVanilla('<p>Bare</p>', false);
    cleanups.push(mounted.cleanup);
    expect(mounted.element.querySelector('.oe-toolbar')).toBeNull();
    expect(mounted.element.querySelector('.oe-prosemirror')).toBeTruthy();
  });

  it('source modules do not depend on React', () => {
    const files = [
      'packages/html/src/create.ts',
      'packages/html/src/browser.ts',
      'packages/core/src/editor/createEditor.ts',
      'packages/core/src/editor/editorConfig.ts',
    ];
    for (const file of files) {
      const source = readFileSync(join(rootDir, file), 'utf8');
      expect(source).not.toMatch(/from ['"]react['"]/);
      expect(source).not.toMatch(/from ['"]react-dom['"]/);
      expect(source).not.toMatch(/from ['"]@tiptap\/react/);
      expect(source).not.toMatch(/from ['"].*components\//);
    }
  });
});

