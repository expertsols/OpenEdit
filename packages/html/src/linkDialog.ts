import { createFocusTrap, normalizeUrl } from '@openedit/core';

/** Minimal editor surface — avoids duplicate @tiptap/core type identity across workspaces. */
type LinkEditor = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  chain: () => any;
  commands: { focus: () => unknown };
  getAttributes: (name: string) => Record<string, unknown>;
  view: { dom: { closest: (sel: string) => Element | null; parentElement: HTMLElement | null } };
};

export type LinkDialogController = {
  open: (
    prefill?: string,
    extras?: { setStatus?: (message: string, tone?: 'info' | 'error') => void },
  ) => void;
  close: () => void;
  destroy: () => void;
};

/** In-shell link dialog — replaces window.prompt for Insert → Link. */
export function createLinkDialog(editor: LinkEditor): LinkDialogController {
  let setStatus: ((message: string, tone?: 'info' | 'error') => void) | undefined;

  const root = document.createElement('div');
  root.className = 'oe-link-dialog';
  root.hidden = true;
  root.innerHTML = `
    <div class="oe-link-dialog__panel" role="dialog" aria-label="Insert link" aria-modal="true">
      <h2 class="oe-link-dialog__title">Insert link</h2>
      <p class="oe-link-dialog__hint">http, https, mailto, or a relative path. javascript: and data: URLs are rejected.</p>
      <label class="oe-link-dialog__field">
        <span class="oe-sr">URL</span>
        <input type="url" data-oe-link-url placeholder="https://example.com" autocomplete="off" />
      </label>
      <p class="oe-link-dialog__error" data-oe-link-error role="alert" hidden></p>
      <div class="oe-link-dialog__actions">
        <button type="button" class="oe-text-button" data-oe-link-remove hidden>Remove</button>
        <span class="oe-link-dialog__spacer"></span>
        <button type="button" class="oe-text-button" data-oe-link-cancel>Cancel</button>
        <button type="button" class="oe-text-button oe-text-button-primary" data-oe-link-apply>Apply</button>
      </div>
    </div>
  `;

  const host =
    (editor.view.dom.closest('.oe-shell') as HTMLElement | null) ??
    editor.view.dom.parentElement ??
    document.body;
  host.appendChild(root);
  const trap = createFocusTrap(root);

  const input = root.querySelector<HTMLInputElement>('[data-oe-link-url]')!;
  const errorEl = root.querySelector<HTMLElement>('[data-oe-link-error]')!;
  const removeBtn = root.querySelector<HTMLButtonElement>('[data-oe-link-remove]')!;
  const titleEl = root.querySelector<HTMLElement>('.oe-link-dialog__title')!;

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

  const apply = () => {
    const raw = input.value.trim();
    if (raw === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setStatus?.('Link removed.');
      close();
      return;
    }
    const href = normalizeUrl(raw);
    if (!href) {
      const message = 'That link is not allowed.';
      showError(message);
      setStatus?.(message, 'error');
      input.focus();
      input.select();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href, target: '_blank', rel: 'noopener noreferrer nofollow' })
      .run();
    setStatus?.('Link applied.');
    close();
  };

  const remove = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    setStatus?.('Link removed.');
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
      apply();
    }
  };

  root.querySelector('[data-oe-link-cancel]')?.addEventListener('click', () => close());
  root.querySelector('[data-oe-link-apply]')?.addEventListener('click', () => apply());
  removeBtn.addEventListener('click', () => remove());
  root.addEventListener('click', (event) => {
    if (event.target === root) close();
  });
  document.addEventListener('keydown', onKey);

  return {
    open(prefill = '', extras) {
      setStatus = extras?.setStatus;
      const existing = (editor.getAttributes('link').href as string | undefined) ?? '';
      const initial = prefill || existing;
      titleEl.textContent = existing ? 'Edit link' : 'Insert link';
      removeBtn.hidden = !existing;
      root.hidden = false;
      showError(null);
      input.value = initial;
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
