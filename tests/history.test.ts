import { afterEach, describe, expect, it } from 'vitest';
import { mountEngine } from './helpers';

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

describe('history', () => {
  it('undoes and redoes content changes', () => {
    const mounted = mountEngine('<p>Start</p>');
    cleanups.push(mounted.cleanup);
    const { editor } = mounted;
    expect(editor.commands.insertContent(' plus')).toBe(true);
    expect(editor.getText()).toContain('plus');
    expect(editor.commands.undo()).toBe(true);
    expect(editor.getText()).not.toContain('plus');
    expect(editor.commands.redo()).toBe(true);
    expect(editor.getText()).toContain('plus');
  });
});
