import type { Editor } from '@tiptap/core';
import { createFocusTrap } from '../../dom/focusTrap';
import { embedErrorMessage, parseEmbedUrlResult } from './providers';

export type EmbedDialogController = {
  open: (
    prefill?: string,
    extras?: { setStatus?: (message: string, tone?: 'info' | 'error') => void },
  ) => void;
  close: () => void;
  destroy: () => void;
};

/** In-editor embed URL dialog — replaces fragile window.prompt. */
export function createEmbedDialog(editor: Editor): EmbedDialogController {
  let setStatus: ((message: string, tone?: 'info' | 'error') => void) | undefined;

  const root = document.createElement('div');
  root.className = 'oe-embed-dialog';
  root.hidden = true;
  root.innerHTML = `
    <div class="oe-embed-dialog__panel" role="dialog" aria-label="Insert embed" aria-modal="true">
      <h2 class="oe-embed-dialog__title">Insert embed</h2>
      <p class="oe-embed-dialog__hint">Paste a YouTube or Vimeo video URL, or any https link.</p>
      <label class="oe-embed-dialog__field">
        <span class="oe-sr">URL</span>
        <input type="url" data-oe-embed-url placeholder="https://youtu.be/…" autocomplete="off" />
      </label>
      <p class="oe-embed-dialog__error" data-oe-embed-error role="alert" hidden></p>
      <div class="oe-embed-dialog__actions">
        <button type="button" class="oe-text-button" data-oe-embed-cancel>Cancel</button>
        <button type="button" class="oe-text-button oe-text-button-primary" data-oe-embed-insert>Insert</button>
      </div>
    </div>
  `;

  const host =
    editor.view.dom.closest('.oe-shell') ?? editor.view.dom.parentElement ?? document.body;
  host.appendChild(root);
  const trap = createFocusTrap(root);

  const input = root.querySelector<HTMLInputElement>('[data-oe-embed-url]')!;
  const errorEl = root.querySelector<HTMLElement>('[data-oe-embed-error]')!;

  const showError = (message: string | null) => {
    if (!message) {
      errorEl.hidden = true;
      errorEl.textContent = '';
      return;
    }
    errorEl.hidden = false;
    errorEl.textContent = message;
  };

  const close = () => {
    if (root.hidden) return;
    trap.deactivate({ restore: false });
    root.hidden = true;
    showError(null);
    editor.commands.focus();
  };

  const insert = () => {
    const result = parseEmbedUrlResult(input.value);
    if (!result.ok) {
      const message = embedErrorMessage(result.reason);
      showError(message);
      setStatus?.(message, 'error');
      input.focus();
      input.select();
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ok = (editor.chain().focus() as any).setEmbed({ src: result.embed.src }).run();
    if (!ok) {
      const message = 'Could not insert that embed.';
      showError(message);
      setStatus?.(message, 'error');
      return;
    }
    setStatus?.(
      result.embed.provider === 'url'
        ? `Inserted link card: ${result.embed.title}`
        : `Inserted ${result.embed.provider} embed.`,
    );
    close();
  };

  const onKey = (event: KeyboardEvent) => {
    if (root.hidden) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
    if (event.key === 'Enter' && event.target === input) {
      event.preventDefault();
      insert();
    }
  };

  root.querySelector('[data-oe-embed-cancel]')?.addEventListener('click', () => close());
  root.querySelector('[data-oe-embed-insert]')?.addEventListener('click', () => insert());
  root.addEventListener('click', (event) => {
    if (event.target === root) close();
  });
  document.addEventListener('keydown', onKey);

  return {
    open(prefill = '', extras) {
      setStatus = extras?.setStatus;
      root.hidden = false;
      showError(null);
      input.value = prefill;
      trap.activate();
      requestAnimationFrame(() => {
        input.focus();
        input.select();
      });
    },
    close,
    destroy() {
      trap.deactivate({ restore: false });
      document.removeEventListener('keydown', onKey);
      root.remove();
    },
  };
}
