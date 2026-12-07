import { afterEach, describe, expect, it } from 'vitest';
import { create } from '@openedit/html';

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

function mount() {
  const element = document.createElement('div');
  document.body.appendChild(element);
  const editor = create({ element, content: '<p>Hello</p>', ui: true });
  const shell = element.querySelector<HTMLElement>('.oe-shell')!;
  return {
    editor,
    shell,
    cleanup() {
      if (!editor.isDestroyed()) editor.destroy();
      element.remove();
    },
  };
}

function key(target: HTMLElement, keyName: string, init: KeyboardEventInit = {}): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key: keyName, bubbles: true, cancelable: true, ...init }),
  );
}

describe('menubar accessibility', () => {
  it('exposes menubar labels and opens the first item with ArrowDown', () => {
    const mounted = mount();
    cleanups.push(mounted.cleanup);
    const { shell } = mounted;

    expect(shell.querySelector('[role="menubar"]')?.getAttribute('aria-label')).toBe('Editor menu');
    expect(shell.querySelector('[role="toolbar"]')?.getAttribute('aria-label')).toBe('Formatting');
    expect(shell.querySelector('[data-oe-statusbar]')?.getAttribute('aria-label')).toBe(
      'Editor status',
    );
    expect(
      shell.querySelector('[data-oe-wordcount]')?.getAttribute('aria-label'),
    ).toBe('Word and character count');

    const file = shell.querySelector<HTMLButtonElement>('[data-oe-menu="file"]')!;
    expect(file.getAttribute('role')).toBe('menuitem');
    expect(file.getAttribute('aria-controls')).toBe('oe-menu-file');
    file.focus();
    key(file, 'ArrowDown');

    const panel = shell.querySelector<HTMLElement>('[data-oe-menu-panel="file"]')!;
    expect(panel.hidden).toBe(false);
    expect(file.getAttribute('aria-expanded')).toBe('true');
    const firstItem = panel.querySelector<HTMLButtonElement>('[role="menuitem"]')!;
    expect(document.activeElement).toBe(firstItem);
  });

  it('moves across top-level menus with ArrowRight and closes with Escape', () => {
    const mounted = mount();
    cleanups.push(mounted.cleanup);
    const { shell } = mounted;

    const file = shell.querySelector<HTMLButtonElement>('[data-oe-menu="file"]')!;
    const edit = shell.querySelector<HTMLButtonElement>('[data-oe-menu="edit"]')!;
    file.focus();
    key(file, 'ArrowRight');
    expect(document.activeElement).toBe(edit);

    key(edit, 'Enter');
    const editPanel = shell.querySelector<HTMLElement>('[data-oe-menu-panel="edit"]')!;
    expect(editPanel.hidden).toBe(false);
    const item = editPanel.querySelector<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')!;
    expect(document.activeElement).toBe(item);

    key(item, 'Escape');
    expect(editPanel.hidden).toBe(true);
    expect(edit.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(edit);
  });
});
