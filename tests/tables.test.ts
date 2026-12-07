import { afterEach, describe, expect, it } from 'vitest';
import { mountEngine } from './helpers';

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

function count(html: string, tag: string) {
  return html.match(new RegExp(`<${tag}\\b`, 'g'))?.length ?? 0;
}

describe('tables', () => {
  it('inserts a table and adds or deletes rows and columns', () => {
    const mounted = mountEngine('<p>Notes</p>');
    cleanups.push(mounted.cleanup);
    const { editor } = mounted;
    expect(editor.commands.insertTable({ rows: 3, cols: 3, withHeaderRow: true })).toBe(true);
    expect(editor.getHTML()).toContain('<table');
    expect(count(editor.getHTML(), 'tr')).toBe(3);
    expect(editor.getHTML()).toContain('<th');

    expect(editor.commands.addRowAfter()).toBe(true);
    expect(count(editor.getHTML(), 'tr')).toBe(4);
    expect(editor.commands.deleteRow()).toBe(true);
    expect(count(editor.getHTML(), 'tr')).toBe(3);

    const cellsBefore = count(editor.getHTML(), 'td') + count(editor.getHTML(), 'th');
    expect(editor.commands.addColumnAfter()).toBe(true);
    const cellsAfterAdd = count(editor.getHTML(), 'td') + count(editor.getHTML(), 'th');
    expect(cellsAfterAdd).toBeGreaterThan(cellsBefore);
    expect(editor.commands.deleteColumn()).toBe(true);
    const cellsAfterDelete = count(editor.getHTML(), 'td') + count(editor.getHTML(), 'th');
    expect(cellsAfterDelete).toBe(cellsBefore);
  });
});

