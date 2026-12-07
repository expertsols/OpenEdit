import { afterEach, describe, expect, it } from 'vitest';
import { mountApi } from './helpers';

const cleanups: Array<() => void> = [];

afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup());
});

describe('editor lifecycle', () => {
  it('initializes with content', () => {
    const mounted = mountApi('<p>Hello OpenEdit</p>');
    cleanups.push(mounted.cleanup);
    expect(mounted.editor.getHTML()).toContain('Hello OpenEdit');
    expect(mounted.editor.getText()).toContain('Hello OpenEdit');
    expect(mounted.editor.isDestroyed()).toBe(false);
    expect(mounted.editor.isEditable()).toBe(true);
  });

  it('destroys once and rejects later use', () => {
    const mounted = mountApi();
    mounted.editor.destroy();
    mounted.editor.destroy();
    expect(mounted.editor.isDestroyed()).toBe(true);
    expect(() => mounted.editor.getHTML()).toThrow(/destroyed/);
    mounted.element.remove();
  });

  it('clears to an empty document', () => {
    const mounted = mountApi('<p>Temporary</p>');
    cleanups.push(mounted.cleanup);
    mounted.editor.clear();
    expect(mounted.editor.getText().trim()).toBe('');
  });

  it('reads and writes JSON and HTML', () => {
    const mounted = mountApi('<p>Hello OpenEdit</p>');
    cleanups.push(mounted.cleanup);
    const json = mounted.editor.getJSON();
    expect(json.type).toBe('doc');
    mounted.editor.clear();
    mounted.editor.setJSON(json);
    expect(mounted.editor.getHTML()).toContain('Hello OpenEdit');

    mounted.editor.setHTML('<p><strong>Saved</strong></p>');
    expect(mounted.editor.getHTML()).toContain('Saved');
    expect(mounted.editor.getText()).toContain('Saved');

    mounted.editor.setText('Plain\nLines');
    expect(mounted.editor.getText()).toContain('Plain');
    expect(mounted.editor.getText()).toContain('Lines');
    expect(mounted.editor.getHTML()).not.toContain('<strong>');
  });

  it('emits change events', () => {
    const api = mountApi('<p>Hello</p>');
    cleanups.push(api.cleanup);
    const seen: string[] = [];
    const listener = (change: { text: string }) => seen.push(change.text);
    const stop = api.editor.on('change', listener);
    api.editor.setHTML('<p>Updated</p>');
    stop();
    api.editor.setHTML('<p>Ignored</p>');
    api.editor.on('change', listener);
    api.editor.setHTML('<p>Again</p>');
    api.editor.off('change', listener);
    api.editor.setHTML('<p>AfterOff</p>');
    expect(seen.some((text) => text.includes('Updated'))).toBe(true);
    expect(seen.some((text) => text.includes('Ignored'))).toBe(false);
    expect(seen.some((text) => text.includes('Again'))).toBe(true);
    expect(seen.some((text) => text.includes('AfterOff'))).toBe(false);
  });
});

