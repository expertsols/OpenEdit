import type { Editor } from '@tiptap/core';
import type { OpenEditPlugin } from './types';

function countStats(text: string): { words: number; chars: number; charsNoSpaces: number } {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const chars = text.length;
  const charsNoSpaces = text.replace(/\s/g, '').length;
  return { words, chars, charsNoSpaces };
}

function formatCount(text: string): string {
  const { words, chars, charsNoSpaces } = countStats(text);
  return `${words.toLocaleString()} words · ${chars.toLocaleString()} characters · ${charsNoSpaces.toLocaleString()} without spaces`;
}

function resolveCountEl(editor: Editor): HTMLElement | null {
  const shell =
    editor.view.dom.closest<HTMLElement>('.oe-shell') ??
    editor.view.dom.closest<HTMLElement>('[data-oe-statusbar]')?.parentElement;
  if (!shell) return null;

  const bar = shell.querySelector<HTMLElement>('[data-oe-statusbar]');
  if (!bar) return null;

  let el = bar.querySelector<HTMLElement>('[data-oe-wordcount]');
  if (el) return el;

  el = document.createElement('div');
  el.className = 'oe-statusbar__count';
  el.setAttribute('data-oe-wordcount', '');
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('aria-atomic', 'true');
  el.setAttribute('aria-label', 'Word and character count');

  const brand = bar.querySelector('.oe-statusbar__branding');
  if (brand) bar.insertBefore(el, brand);
  else bar.appendChild(el);
  return el;
}

function paintCount(editor: Editor): void {
  const el = resolveCountEl(editor);
  if (!el) return;
  el.textContent = formatCount(editor.getText());
}

/** Live status-bar word/character count (always visible when UI chrome is present). */
export const characterCountPlugin: OpenEditPlugin = {
  name: 'openedit.characterCount',
  version: '0.1.0',
  setup({ editor }) {
    const update = () => paintCount(editor);
    update();
    editor.on('update', update);
    editor.on('selectionUpdate', update);
    return () => {
      editor.off('update', update);
      editor.off('selectionUpdate', update);
    };
  },
};

export default characterCountPlugin;
