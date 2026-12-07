import { createFocusTrap, sanitizeHtml, type FocusTrap } from '@openedit/core';

export type PreviewChrome = {
  editor: { commands: { focus: () => void }; getHTML: () => string };
  shell: HTMLElement;
  setStatus: (message: string, tone?: 'info' | 'error') => void;
  currentHtml: () => string;
  closeMenus: () => void;
};

const previewTraps = new WeakMap<HTMLElement, FocusTrap>();

export function isPreviewOpen(shell: HTMLElement): boolean {
  const dialog = shell.querySelector<HTMLElement>('[data-oe-preview-dialog]');
  return Boolean(dialog && !dialog.hidden);
}

export function ensurePreviewDialog(chrome: PreviewChrome): HTMLElement {
  const { shell } = chrome;
  let root = shell.querySelector<HTMLElement>('[data-oe-preview-dialog]');
  if (root) return root;

  root = document.createElement('div');
  root.className = 'oe-preview-dialog';
  root.hidden = true;
  root.setAttribute('data-oe-preview-dialog', '');
  root.innerHTML = `
    <div class="oe-preview-dialog__panel" role="dialog" aria-modal="true" aria-labelledby="oe-preview-title">
      <div class="oe-preview-dialog__header">
        <h2 class="oe-preview-dialog__title" id="oe-preview-title">Preview</h2>
        <button type="button" class="oe-preview-dialog__x" data-oe-preview-close aria-label="Close">×</button>
      </div>
      <div class="oe-preview-dialog__body">
        <div class="oe-preview-dialog__content" data-oe-preview-body></div>
      </div>
      <div class="oe-preview-dialog__footer">
        <button type="button" class="oe-preview-dialog__close" data-oe-preview-close>Close</button>
      </div>
    </div>
  `;

  root.addEventListener('click', (event) => {
    if (event.target === root) closePreviewDialog(chrome);
  });
  root.querySelectorAll('[data-oe-preview-close]').forEach((el) => {
    el.addEventListener('click', () => closePreviewDialog(chrome));
  });

  shell.appendChild(root);
  previewTraps.set(root, createFocusTrap(root));
  return root;
}

export function openPreviewDialog(chrome: PreviewChrome): void {
  const root = ensurePreviewDialog(chrome);
  const body = root.querySelector<HTMLElement>('[data-oe-preview-body]');
  if (body) {
    body.innerHTML = sanitizeHtml(chrome.currentHtml()) || '<p></p>';
  }
  chrome.closeMenus();
  root.hidden = false;
  previewTraps.get(root)?.activate();
  root.querySelector<HTMLButtonElement>('[data-oe-preview-close]')?.focus();
  chrome.setStatus('Preview open.');
}

export function closePreviewDialog(chrome: PreviewChrome): void {
  const root = chrome.shell.querySelector<HTMLElement>('[data-oe-preview-dialog]');
  if (!root || root.hidden) return;
  previewTraps.get(root)?.deactivate({ restore: false });
  root.hidden = true;
  const body = root.querySelector<HTMLElement>('[data-oe-preview-body]');
  if (body) body.innerHTML = '';
  chrome.editor.commands.focus();
  chrome.setStatus('Preview closed.');
}

export function togglePreviewDialog(chrome: PreviewChrome): void {
  if (isPreviewOpen(chrome.shell)) closePreviewDialog(chrome);
  else openPreviewDialog(chrome);
}

const PRINT_DOCUMENT_STYLES = `
  :root { color-scheme: light; }
  body {
    margin: 0;
    padding: 1.25rem 1.5rem;
    color: #0f172a;
    font: 16px/1.6 ui-sans-serif, system-ui, sans-serif;
  }
  h1, h2, h3 { line-height: 1.25; }
  img, video, iframe { max-width: 100%; }
  pre, code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #cbd5e1; padding: 0.35rem 0.5rem; }
  a { color: #1d4ed8; }
  @media print {
    body { padding: 0; }
  }
`;

/** Print the document via a hidden iframe (no popup blocker; skips host-page chrome). */
export function printDocument(chrome: PreviewChrome): void {
  const html = sanitizeHtml(chrome.currentHtml());
  let frame = chrome.shell.querySelector<HTMLIFrameElement>('[data-oe-print-frame]');
  if (!frame) {
    frame = document.createElement('iframe');
    frame.setAttribute('data-oe-print-frame', '');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText =
      'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;';
    chrome.shell.appendChild(frame);
  }

  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) {
    chrome.setStatus('Could not open print view.', 'error');
    return;
  }

  doc.open();
  doc.write(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>Print — OpenEdit</title>
<style>${PRINT_DOCUMENT_STYLES}</style>
</head>
<body>${html || '<p></p>'}</body>
</html>`);
  doc.close();

  const runPrint = () => {
    try {
      win.focus();
      win.print();
      chrome.setStatus('Print dialog opened.');
    } catch {
      chrome.setStatus('Could not open print dialog.', 'error');
    }
  };

  window.setTimeout(runPrint, doc.readyState === 'complete' ? 50 : 150);
}
