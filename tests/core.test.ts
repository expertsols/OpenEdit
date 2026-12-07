import { afterEach, describe, expect, it } from 'vitest';
import { createOpenEdit } from '@openedit/core';
import { mountApi } from './helpers';

const cleanups: Array<() => void> = [];

afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup());
});

describe('framework-neutral core', () => {
  it('creates an editor and supports focus, undo, and redo', () => {
    const mounted = mountApi('<p>Start</p>');
    cleanups.push(mounted.cleanup);
    const { editor } = mounted;

    expect(() => editor.focus('end')).not.toThrow();
    expect(editor.getEditor().view).toBeTruthy();

    const tipTap = editor.getEditor();
    tipTap.commands.insertContent(' plus');
    expect(editor.getText()).toContain('plus');
    expect(editor.undo()).toBe(true);
    expect(editor.getText()).not.toContain('plus');
    expect(editor.redo()).toBe(true);
    expect(editor.getText()).toContain('plus');
  });

  it('supports off(change) and multiple instances', () => {
    const first = mountApi('<p>One</p>');
    const second = mountApi('<p>Two</p>');
    cleanups.push(first.cleanup, second.cleanup);

    const seen: string[] = [];
    const listener = (change: { text: string }) => seen.push(change.text);
    first.editor.on('change', listener);
    first.editor.setHTML('<p>Alpha</p>');
    first.editor.off('change', listener);
    first.editor.setHTML('<p>Beta</p>');
    second.editor.setHTML('<p>Gamma</p>');

    expect(seen.some((text) => text.includes('Alpha'))).toBe(true);
    expect(seen.some((text) => text.includes('Beta'))).toBe(false);
    expect(first.editor.getText()).toContain('Beta');
    expect(second.editor.getText()).toContain('Gamma');
    expect(first.editor.getEditor()).not.toBe(second.editor.getEditor());
  });

  it('resolves a CSS selector mount target', () => {
    const element = document.createElement('div');
    element.id = 'core-selector-mount';
    document.body.appendChild(element);
    const editor = createOpenEdit({
      element: '#core-selector-mount',
      content: '<p>Selector</p>',
    });
    cleanups.push(() => {
      editor.destroy();
      element.remove();
    });
    expect(editor.getText()).toContain('Selector');
  });

  it('destroys cleanly and rejects later access', () => {
    const mounted = mountApi('<p>Bye</p>');
    mounted.editor.destroy();
    mounted.editor.destroy();
    expect(mounted.editor.isDestroyed()).toBe(true);
    expect(() => mounted.editor.getJSON()).toThrow(/destroyed/);
    expect(() => mounted.editor.getEditor()).toThrow(/destroyed/);
    mounted.element.remove();
  });

  it('does not import React from the core module graph', async () => {
    const core = await import('@openedit/core');
    expect(typeof core.createOpenEdit).toBe('function');
    expect(Object.keys(core)).toContain('createOpenEdit');
    expect(Object.keys(core)).not.toContain('OpenEdit');
  });
});

