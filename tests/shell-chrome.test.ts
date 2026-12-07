import { afterEach, describe, expect, it, vi } from 'vitest';
import { create } from '@openedit/html';

const cleanups: Array<() => void> = [];
afterEach(() => cleanups.splice(0).forEach((cleanup) => cleanup()));

function mount(content = '<p>Hello <strong>world</strong></p>') {
  const element = document.createElement('div');
  document.body.appendChild(element);
  const editor = create({ element, content, ui: true });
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

function clickCmd(shell: HTMLElement, command: string): void {
  const el = shell.querySelector<HTMLElement>(`[data-oe-cmd="${command}"]`);
  expect(el, `missing command ${command}`).toBeTruthy();
  el!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}

describe('Standard HTML shell chrome', () => {
  it('opens and closes Preview with sanitized body content', () => {
    const mounted = mount('<p>Safe</p><script>alert(1)</script>');
    cleanups.push(mounted.cleanup);
    const { shell } = mounted;

    clickCmd(shell, 'preview');
    const dialog = shell.querySelector<HTMLElement>('[data-oe-preview-dialog]')!;
    expect(dialog.hidden).toBe(false);
    const body = dialog.querySelector('[data-oe-preview-body]')!.innerHTML.toLowerCase();
    expect(body).toContain('safe');
    expect(body).not.toContain('<script');

    dialog.querySelector<HTMLElement>('[data-oe-preview-close]')!.click();
    expect(dialog.hidden).toBe(true);
  });

  it('round-trips Rich → HTML → Rich with sanitize', () => {
    const mounted = mount('<p>Start</p>');
    cleanups.push(mounted.cleanup);
    const { shell, editor } = mounted;

    clickCmd(shell, 'view.html');
    expect(shell.dataset.viewMode).toBe('html');
    const source = shell.querySelector<HTMLTextAreaElement>('[data-oe-source]')!;
    source.value = '<p>Edited</p><script>alert(1)</script>';

    clickCmd(shell, 'view.rich');
    expect(shell.dataset.viewMode).toBe('rich');
    const html = editor.getHTML().toLowerCase();
    expect(html).toContain('edited');
    expect(html).not.toContain('<script');
  });

  it('prepares a print iframe document', () => {
    const mounted = mount('<p>Print me</p>');
    cleanups.push(mounted.cleanup);
    const { shell } = mounted;

    clickCmd(shell, 'print');
    const frame = shell.querySelector<HTMLIFrameElement>('[data-oe-print-frame]');
    expect(frame).toBeTruthy();
    expect(frame?.contentDocument?.body?.innerHTML.toLowerCase()).toContain('print me');
  });

  it('opens the link dialog instead of window.prompt', () => {
    const mounted = mount('<p>Link me</p>');
    cleanups.push(mounted.cleanup);
    const { shell } = mounted;
    const promptSpy = vi.spyOn(window, 'prompt');

    clickCmd(shell, 'link');
    const dialog = shell.querySelector<HTMLElement>('.oe-link-dialog');
    expect(dialog).toBeTruthy();
    expect(dialog?.hidden).toBe(false);
    expect(promptSpy).not.toHaveBeenCalled();
    promptSpy.mockRestore();
  });
});
