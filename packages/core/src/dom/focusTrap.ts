const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function focusableWithin(container: HTMLElement): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)].filter((el) => {
    if (el.closest('[hidden]')) return false;
    if (el.getAttribute('aria-hidden') === 'true') return false;
    return true;
  });
}

export type FocusTrap = {
  /** Capture previously focused element and start Tab cycling inside `container`. */
  activate: () => void;
  /** Stop trapping. Pass `restore: false` when the caller will move focus itself. */
  deactivate: (options?: { restore?: boolean }) => void;
};

/** Lightweight focus trap for modal dialogs (Preview, Embed, Find/Replace). */
export function createFocusTrap(container: HTMLElement): FocusTrap {
  let previous: HTMLElement | null = null;
  let onKey: ((event: KeyboardEvent) => void) | null = null;

  return {
    activate() {
      previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (onKey) document.removeEventListener('keydown', onKey, true);
      onKey = (event: KeyboardEvent) => {
        if (event.key !== 'Tab') return;
        const nodes = focusableWithin(container);
        if (nodes.length === 0) {
          event.preventDefault();
          container.focus();
          return;
        }
        const first = nodes[0]!;
        const last = nodes[nodes.length - 1]!;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      };
      document.addEventListener('keydown', onKey, true);
    },
    deactivate(options) {
      if (onKey) document.removeEventListener('keydown', onKey, true);
      onKey = null;
      if (options?.restore === false) {
        previous = null;
        return;
      }
      previous?.focus?.();
      previous = null;
    },
  };
}
