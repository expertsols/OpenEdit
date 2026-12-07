import { afterEach, describe, expect, it } from 'vitest';
import { readFileAsDataUrl } from '@openedit/core';
import { mountEngine } from './helpers';

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

function imagePosition(editor: ReturnType<typeof mountEngine>['editor']) {
  let position = -1;
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name === 'image') position = pos;
  });
  return position;
}

describe('images', () => {
  it('inserts, updates alt text, and removes an image', () => {
    const mounted = mountEngine('<p></p>');
    cleanups.push(mounted.cleanup);
    const { editor } = mounted;
    expect(
      editor.commands.setImage({
        src: 'https://example.com/cat.png',
        alt: 'Cat',
      }),
    ).toBe(true);
    expect(editor.getHTML()).toContain('alt="Cat"');
    expect(editor.getHTML()).toContain('https://example.com/cat.png');

    const position = imagePosition(editor);
    expect(position).toBeGreaterThanOrEqual(0);
    editor.commands.setNodeSelection(position);
    editor.commands.updateAttributes('image', { alt: 'Kitten' });
    expect(editor.getHTML()).toContain('alt="Kitten"');

    editor.commands.setNodeSelection(position);
    editor.commands.deleteSelection();
    expect(editor.getHTML()).not.toContain('<img');
  });

  it('reads a local image as a data URL and rejects other files', async () => {
    const file = new File([new Uint8Array([1, 2, 3, 4])], 'pixel.png', { type: 'image/png' });
    const url = await readFileAsDataUrl(file);
    expect(url.startsWith('data:image/png')).toBe(true);

    const text = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    await expect(readFileAsDataUrl(text)).rejects.toThrow(/PNG, JPEG, GIF, or WebP/);

    const big = new File([new Uint8Array([1, 2, 3, 4, 5])], 'big.png', { type: 'image/png' });
    await expect(readFileAsDataUrl(big, 4)).rejects.toThrow(/5 MB/);
  });
});

