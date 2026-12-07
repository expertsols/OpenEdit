import {
  calloutsPlugin,
  characterCountPlugin,
  createOpenEdit,
  embedsPlugin,
  findReplacePlugin,
  isSafeImageSrc,
  mentionsPlugin,
  readFileAsDataUrl,
  resolveElement,
  resolveOpenEditPlugins,
  sanitizeHtml,
  slashCommandsPlugin,
  type ImageUploadHandler,
  type OpenEditInstance,
  type OpenEditMenuContribution,
  type OpenEditMenuItem,
  type OpenEditOptions,
  type OpenEditPlugin,
  type OpenEditTheme,
  type OpenEditToolbarContribution,
} from '@openedit/core';
import { createLinkDialog, type LinkDialogController } from './linkDialog';
import { wireMenubarKeyboard } from './menubarKeyboard';
import {
  closePreviewDialog,
  isPreviewOpen,
  printDocument,
  togglePreviewDialog,
  type PreviewChrome,
} from './previewPrint';

type Editor = ReturnType<OpenEditInstance['getEditor']>;

export type OpenEditCreateOptions = OpenEditOptions & {
  /** Required mount target: HTMLElement or CSS selector. */
  element: HTMLElement | string;
  /**
   * When true (default), mounts a Standard HTML toolbar/shell around the core editor.
   * Set false for a bare ProseMirror surface (core only).
   */
  ui?: boolean;
  /**
   * Tiny-style status-bar wordmark (default true).
   * Set false to hide, or pass a URL for the branding link.
   */
  branding?: boolean | { url?: string };
};

type MenuDef = { id: string; label: string; items: OpenEditMenuItem[] };

const BASE_MENUS: MenuDef[] = [
  {
    id: 'file',
    label: 'File',
    items: [
      { type: 'item', id: 'newDoc', label: 'New document', command: 'newDoc' },
      { type: 'item', id: 'preview', label: 'Preview', command: 'preview' },
      { type: 'separator', id: 'file-sep-1' },
      { type: 'item', id: 'copyHtml', label: 'Copy HTML', command: 'copyHtml' },
      { type: 'item', id: 'downloadHtml', label: 'Download HTML', command: 'downloadHtml' },
      { type: 'item', id: 'print', label: 'Print…', command: 'print', shortcut: 'Ctrl+P' },
    ],
  },
  {
    id: 'edit',
    label: 'Edit',
    items: [
      { type: 'item', id: 'undo', label: 'Undo', command: 'undo', shortcut: 'Ctrl+Z' },
      { type: 'item', id: 'redo', label: 'Redo', command: 'redo', shortcut: 'Ctrl+Y' },
      { type: 'separator', id: 'edit-sep-1' },
      { type: 'item', id: 'selectAll', label: 'Select all', command: 'selectAll', shortcut: 'Ctrl+A' },
      { type: 'item', id: 'clear', label: 'Clear content', command: 'clear' },
    ],
  },
  {
    id: 'view',
    label: 'View',
    items: [
      { type: 'item', id: 'viewRich', label: 'Rich text', command: 'view.rich', shortcut: 'Ctrl+Shift+R' },
      { type: 'item', id: 'viewHtml', label: 'HTML source', command: 'view.html', shortcut: 'Ctrl+Shift+H' },
      { type: 'separator', id: 'view-sep-1' },
      { type: 'item', id: 'fullscreen', label: 'Fullscreen', command: 'fullscreen' },
      { type: 'item', id: 'showHtmlStats', label: 'Show HTML length', command: 'showHtmlStats' },
    ],
  },
  {
    id: 'insert',
    label: 'Insert',
    items: [
      { type: 'item', id: 'link', label: 'Link…', command: 'link' },
      { type: 'item', id: 'image', label: 'Image…', command: 'image' },
      { type: 'item', id: 'table', label: 'Table', command: 'table' },
      { type: 'item', id: 'divider', label: 'Horizontal rule', command: 'divider' },
    ],
  },
  {
    id: 'format',
    label: 'Format',
    items: [
      { type: 'item', id: 'bold', label: 'Bold', command: 'bold', shortcut: 'Ctrl+B' },
      { type: 'item', id: 'italic', label: 'Italic', command: 'italic', shortcut: 'Ctrl+I' },
      { type: 'item', id: 'underline', label: 'Underline', command: 'underline', shortcut: 'Ctrl+U' },
      { type: 'item', id: 'strike', label: 'Strikethrough', command: 'strike' },
      { type: 'item', id: 'code', label: 'Inline code', command: 'code' },
      { type: 'separator', id: 'format-sep-1' },
      { type: 'item', id: 'paragraph', label: 'Paragraph', command: 'paragraph' },
      { type: 'item', id: 'h1', label: 'Heading 1', command: 'h1' },
      { type: 'item', id: 'h2', label: 'Heading 2', command: 'h2' },
      { type: 'item', id: 'h3', label: 'Heading 3', command: 'h3' },
      { type: 'separator', id: 'format-sep-2' },
      { type: 'item', id: 'bullet', label: 'Bullet list', command: 'bullet' },
      { type: 'item', id: 'ordered', label: 'Numbered list', command: 'ordered' },
      { type: 'item', id: 'quote', label: 'Blockquote', command: 'quote' },
      { type: 'item', id: 'codeBlock', label: 'Code block', command: 'codeBlock' },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: [{ type: 'item', id: 'focusEnd', label: 'Focus editor', command: 'focusEnd' }],
  },
  {
    id: 'table',
    label: 'Table',
    items: [
      { type: 'item', id: 'insertTable', label: 'Insert table', command: 'table' },
      { type: 'separator', id: 'table-sep-1' },
      { type: 'item', id: 'addColumnBefore', label: 'Add column before', command: 'addColumnBefore' },
      { type: 'item', id: 'addColumnAfter', label: 'Add column after', command: 'addColumnAfter' },
      { type: 'item', id: 'deleteColumn', label: 'Delete column', command: 'deleteColumn' },
      { type: 'separator', id: 'table-sep-2' },
      { type: 'item', id: 'addRowBefore', label: 'Add row before', command: 'addRowBefore' },
      { type: 'item', id: 'addRowAfter', label: 'Add row after', command: 'addRowAfter' },
      { type: 'item', id: 'deleteRow', label: 'Delete row', command: 'deleteRow' },
      { type: 'separator', id: 'table-sep-3' },
      { type: 'item', id: 'deleteTable', label: 'Delete table', command: 'deleteTable' },
    ],
  },
  {
    id: 'help',
    label: 'Help',
    items: [
      { type: 'item', id: 'about', label: 'About OpenEdit', command: 'about' },
      { type: 'item', id: 'keyboardTips', label: 'Keyboard tips', command: 'keyboardTips' },
    ],
  },
];

/** Official plugins shipped with the Standard HTML / CDN bundle. */
export const builtInPlugins = {
  characterCount: characterCountPlugin,
  callouts: calloutsPlugin,
  embeds: embedsPlugin,
  mentions: mentionsPlugin,
  slashCommands: slashCommandsPlugin,
  findReplace: findReplacePlugin,
} as const;

const DEFAULT_UI_PLUGINS: OpenEditPlugin[] = [
  characterCountPlugin,
  calloutsPlugin,
  embedsPlugin,
  mentionsPlugin,
  slashCommandsPlugin,
  findReplacePlugin,
];

function btn(label: string, action: string, text: string): string {
  return `<button type="button" class="oe-button" data-oe-cmd="${action}" aria-label="${label}" title="${label}">${text}</button>`;
}

function menuItemHtml(item: OpenEditMenuItem): string {
  if (item.type === 'separator') {
    return `<div class="oe-menu-sep" role="separator"></div>`;
  }
  const tip = item.shortcut
    ? `<span class="oe-menu-shortcut" aria-hidden="true">${item.shortcut}</span>`
    : '';
  const shortcutAttr = item.shortcut
    ? ` aria-keyshortcuts="${item.shortcut.replace(/\bCtrl\b/gi, 'Control').replace(/\bCmd\b/gi, 'Meta')}"`
    : '';
  return `<button type="button" class="oe-menu-item" role="menuitem" data-oe-cmd="${item.command}"${shortcutAttr}><span>${item.label}</span>${tip}</button>`;
}

function buildMenu(id: string, label: string, items: OpenEditMenuItem[]): string {
  return `
    <div class="oe-menubar-item">
      <button type="button" class="oe-menubar-btn" role="menuitem" data-oe-menu="${id}" aria-haspopup="true" aria-expanded="false" aria-controls="oe-menu-${id}">${label}</button>
      <div class="oe-menu" role="menu" id="oe-menu-${id}" data-oe-menu-panel="${id}" aria-label="${label}" hidden>${items.map(menuItemHtml).join('')}</div>
    </div>`;
}

function mergeMenus(
  base: MenuDef[],
  contributions: OpenEditMenuContribution[],
): MenuDef[] {
  const menus = base.map((menu) => ({
    ...menu,
    items: [...menu.items],
  }));
  const byId = new Map(menus.map((menu) => [menu.id, menu]));

  for (const contribution of contributions) {
    let menu = byId.get(contribution.menu);
    if (!menu) {
      menu = {
        id: contribution.menu,
        label: contribution.menu.charAt(0).toUpperCase() + contribution.menu.slice(1),
        items: [],
      };
      menus.push(menu);
      byId.set(menu.id, menu);
    }
    if (contribution.position === 'start') {
      menu.items = [...contribution.items, ...menu.items];
    } else {
      menu.items = [...menu.items, ...contribution.items];
    }
  }

  return menus;
}

function pluginToolbarHtml(items: OpenEditToolbarContribution[]): string {
  if (!items.length) return '';
  const buttons = items
    .map((item) =>
      btn(item.label, item.command, item.iconHtml ?? item.label),
    )
    .join('');
  return `
    <div class="oe-toolbar-sep" aria-hidden="true"></div>
    <div class="oe-toolbar-group" role="group" aria-label="Plugins">${buttons}</div>`;
}

/** Compact status-bar wordmark (Tiny-style branding slot). */
function openEditBrandMarkSvg(): string {
  return `<svg class="oe-brand-mark" height="14" viewBox="0 0 86 14" width="86" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <rect class="oe-brand-mark__badge" x="0" y="0.5" width="13" height="13" rx="3"/>
  <text class="oe-brand-mark__badge-text" x="6.5" y="10" text-anchor="middle" font-size="7.5" font-weight="750" font-family="ui-sans-serif, system-ui, sans-serif">OE</text>
  <text class="oe-brand-mark__word" x="17" y="11" font-size="11" font-weight="650" font-family="ui-sans-serif, system-ui, sans-serif" letter-spacing="-0.02em">OpenEdit</text>
</svg>`;
}

function resolveBranding(
  branding: OpenEditCreateOptions['branding'],
): { show: boolean; url: string | null } {
  if (branding === false) return { show: false, url: null };
  if (branding === true || branding == null) return { show: true, url: null };
  return { show: true, url: branding.url?.trim() || null };
}

function statusBarHtml(branding: { show: boolean; url: string | null }): string {
  const mark = openEditBrandMarkSvg();
  const brand = !branding.show
    ? ''
    : branding.url
      ? `<a class="oe-statusbar__branding" href="${branding.url}" target="_blank" rel="noopener noreferrer" aria-label="OpenEdit" title="OpenEdit">${mark}</a>`
      : `<span class="oe-statusbar__branding" aria-label="OpenEdit" title="OpenEdit">${mark}</span>`;

  return `
    <div class="oe-statusbar" data-oe-statusbar role="region" aria-label="Editor status">
      <div class="oe-statusbar__modes" role="group" aria-label="Editor view">
        <button type="button" class="oe-statusbar__mode" data-oe-cmd="view.rich" data-oe-view-mode="rich" aria-pressed="true" aria-label="Rich text view">Rich</button>
        <button type="button" class="oe-statusbar__mode" data-oe-cmd="view.html" data-oe-view-mode="html" aria-pressed="false" aria-label="HTML source view">HTML</button>
      </div>
      <div class="oe-statusbar__text" role="status" aria-live="polite" aria-atomic="true" data-oe-status></div>
      <div class="oe-statusbar__count" data-oe-wordcount aria-live="polite" aria-atomic="true" aria-label="Word and character count"></div>
      ${brand}
    </div>`;
}

/** Light HTML pretty-print for the source pane. */
function prettyHtml(html: string): string {
  const compact = html.trim();
  if (!compact) return '';
  return compact
    .replace(/></g, '>\n<')
    .replace(/\n{3,}/g, '\n\n');
}

function getViewMode(shell: HTMLElement): 'rich' | 'html' {
  return shell.dataset.viewMode === 'html' ? 'html' : 'rich';
}

function syncViewModeUi(shell: HTMLElement): void {
  const mode = getViewMode(shell);
  shell.querySelectorAll<HTMLElement>('[data-oe-view-mode]').forEach((el) => {
    const on = el.dataset.oeViewMode === mode;
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  const toolbar = shell.querySelector<HTMLElement>('.oe-toolbar');
  const menubar = shell.querySelector<HTMLElement>('.oe-menubar');
  if (toolbar) toolbar.dataset.disabled = mode === 'html' ? 'true' : 'false';
  // Keep View / File / Help usable; mark format-heavy menus via shell mode class
  if (menubar) menubar.dataset.sourceMode = mode === 'html' ? 'true' : 'false';
}

function setViewMode(chrome: ShellChrome, mode: 'rich' | 'html'): void {
  const { editor, shell } = chrome;
  const source = shell.querySelector<HTMLTextAreaElement>('[data-oe-source]');
  const current = getViewMode(shell);
  if (!source) return;

  if (isPreviewOpen(shell)) {
    closePreviewDialog(asPreviewChrome(chrome));
  }

  if (mode === 'html') {
    if (current !== 'html') {
      source.value = prettyHtml(editor.getHTML());
    }
    shell.dataset.viewMode = 'html';
    syncViewModeUi(shell);
    source.focus();
    setStatus(chrome, 'HTML source view. Edit markup, then switch back to Rich.');
    return;
  }

  if (current === 'html') {
    try {
      editor.commands.setContent(sanitizeHtml(source.value));
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Could not apply HTML.');
      setStatus(chrome, err.message, 'error');
      chrome.onError?.(err);
      return;
    }
  }
  shell.dataset.viewMode = 'rich';
  syncViewModeUi(shell);
  editor.commands.focus('end');
  setStatus(chrome, 'Rich text view.');
}

function asPreviewChrome(chrome: ShellChrome): PreviewChrome {
  return {
    editor: chrome.editor,
    shell: chrome.shell,
    setStatus: (message, tone) => setStatus(chrome, message, tone),
    currentHtml: () => currentHtml(chrome),
    closeMenus: () => closeMenus(chrome.shell),
  };
}

function buildShell(
  theme: OpenEditTheme,
  menus: MenuDef[],
  toolbarExtras: OpenEditToolbarContribution[],
  branding: { show: boolean; url: string | null },
): HTMLElement {
  const root = document.createElement('div');
  root.className = 'oe-shell oe-desktop';
  root.dataset.theme = theme;
  root.innerHTML = `
    <div class="oe-menubar" role="menubar" aria-label="Editor menu">
      ${menus.map((menu) => buildMenu(menu.id, menu.label, menu.items)).join('')}
    </div>
    <div class="oe-toolbar" role="toolbar" aria-label="Formatting" aria-orientation="horizontal">
      <div class="oe-toolbar-group" role="group" aria-label="History">
        ${btn('Undo', 'undo', '↶')}
        ${btn('Redo', 'redo', '↷')}
      </div>
      <div class="oe-toolbar-sep" aria-hidden="true"></div>
      <label class="oe-style-select">
        <span class="oe-sr">Paragraph style</span>
        <select aria-label="Paragraph style" data-oe-block>
          <option value="paragraph">Paragraph</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
        </select>
      </label>
      <div class="oe-toolbar-sep" aria-hidden="true"></div>
      <div class="oe-toolbar-group" role="group" aria-label="Marks">
        ${btn('Bold', 'bold', '<strong>B</strong>')}
        ${btn('Italic', 'italic', '<em>I</em>')}
        ${btn('Underline', 'underline', '<span style="text-decoration:underline">U</span>')}
        ${btn('Strikethrough', 'strike', '<s>S</s>')}
        ${btn('Inline code', 'code', '&lt;/&gt;')}
      </div>
      <div class="oe-toolbar-sep" aria-hidden="true"></div>
      <div class="oe-toolbar-group" role="group" aria-label="Blocks">
        ${btn('Bullet list', 'bullet', '•')}
        ${btn('Numbered list', 'ordered', '1.')}
        ${btn('Blockquote', 'quote', '“”')}
        ${btn('Code block', 'codeBlock', '{ }')}
        ${btn('Divider', 'divider', '—')}
      </div>
      <div class="oe-toolbar-sep" aria-hidden="true"></div>
      <div class="oe-toolbar-group" role="group" aria-label="Insert">
        ${btn('Link', 'link', 'Link')}
        ${btn('Image', 'image', 'Image')}
        ${btn('Table', 'table', 'Table')}
      </div>
      ${pluginToolbarHtml(toolbarExtras)}
    </div>
    <div class="oe-canvas"><div class="oe-engine-host" data-oe-canvas></div></div>
    <label class="oe-source-wrap">
      <span class="oe-sr">HTML source</span>
      <textarea class="oe-source" data-oe-source spellcheck="false" autocomplete="off" aria-label="HTML source"></textarea>
    </label>
    ${statusBarHtml(branding)}
  `;
  root.dataset.viewMode = 'rich';
  return root;
}

type ShellChrome = {
  editor: Editor;
  shell: HTMLElement;
  statusEl: HTMLElement | null;
  onError?: (error: Error) => void;
  imageUpload: ImageUploadHandler;
  linkDialog: LinkDialogController;
  runPluginCommand: (command: string) => boolean;
};

function setStatus(chrome: ShellChrome, message: string, tone: 'info' | 'error' = 'info'): void {
  if (!chrome.statusEl) return;
  chrome.statusEl.dataset.tone = tone;
  chrome.statusEl.setAttribute('aria-live', tone === 'error' ? 'assertive' : 'polite');
  chrome.statusEl.textContent = message;
}

const RICH_ONLY_COMMANDS = new Set([
  'undo',
  'redo',
  'bold',
  'italic',
  'underline',
  'strike',
  'code',
  'bullet',
  'ordered',
  'quote',
  'codeBlock',
  'divider',
  'paragraph',
  'h1',
  'h2',
  'h3',
  'table',
  'addColumnBefore',
  'addColumnAfter',
  'deleteColumn',
  'addRowBefore',
  'addRowAfter',
  'deleteRow',
  'deleteTable',
  'selectAll',
  'link',
  'image',
  'focusEnd',
]);

function currentHtml(chrome: ShellChrome): string {
  if (getViewMode(chrome.shell) === 'html') {
    return chrome.shell.querySelector<HTMLTextAreaElement>('[data-oe-source]')?.value ?? '';
  }
  return chrome.editor.getHTML();
}

function runChromeCommand(chrome: ShellChrome, command: string): void {
  if (command === 'view.rich') {
    setViewMode(chrome, 'rich');
    return;
  }
  if (command === 'view.html') {
    setViewMode(chrome, 'html');
    return;
  }
  if (command === 'view.toggleSource') {
    setViewMode(chrome, getViewMode(chrome.shell) === 'html' ? 'rich' : 'html');
    return;
  }
  if (command === 'preview' || command === 'file.preview') {
    togglePreviewDialog(asPreviewChrome(chrome));
    return;
  }
  if (command === 'preview.exit' || command === 'preview.close') {
    closePreviewDialog(asPreviewChrome(chrome));
    return;
  }
  if (command === 'print' || command === 'file.print') {
    printDocument(asPreviewChrome(chrome));
    return;
  }

  if (chrome.runPluginCommand(command)) return;

  const { editor, shell, onError } = chrome;

  if (getViewMode(shell) === 'html' && RICH_ONLY_COMMANDS.has(command)) {
    setStatus(chrome, 'Switch to Rich to use formatting tools.');
    return;
  }

  // TipTap command typings are extension-augmented at the app/engine layer.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const chain = editor.chain().focus() as any;
  switch (command) {
    case 'undo':
      chain.undo().run();
      break;
    case 'redo':
      chain.redo().run();
      break;
    case 'bold':
      chain.toggleBold().run();
      break;
    case 'italic':
      chain.toggleItalic().run();
      break;
    case 'underline':
      chain.toggleUnderline().run();
      break;
    case 'strike':
      chain.toggleStrike().run();
      break;
    case 'code':
      chain.toggleCode().run();
      break;
    case 'bullet':
      chain.toggleBulletList().run();
      break;
    case 'ordered':
      chain.toggleOrderedList().run();
      break;
    case 'quote':
      chain.toggleBlockquote().run();
      break;
    case 'codeBlock':
      chain.toggleCodeBlock().run();
      break;
    case 'divider':
      chain.setHorizontalRule().run();
      break;
    case 'paragraph':
      chain.setParagraph().run();
      break;
    case 'h1':
      chain.setHeading({ level: 1 }).run();
      break;
    case 'h2':
      chain.setHeading({ level: 2 }).run();
      break;
    case 'h3':
      chain.setHeading({ level: 3 }).run();
      break;
    case 'table':
      chain.insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
      break;
    case 'addColumnBefore':
      chain.addColumnBefore().run();
      break;
    case 'addColumnAfter':
      chain.addColumnAfter().run();
      break;
    case 'deleteColumn':
      chain.deleteColumn().run();
      break;
    case 'addRowBefore':
      chain.addRowBefore().run();
      break;
    case 'addRowAfter':
      chain.addRowAfter().run();
      break;
    case 'deleteRow':
      chain.deleteRow().run();
      break;
    case 'deleteTable':
      chain.deleteTable().run();
      break;
    case 'selectAll':
      chain.selectAll().run();
      break;
    case 'clear':
    case 'newDoc': {
      editor.commands.clearContent(true);
      const source = shell.querySelector<HTMLTextAreaElement>('[data-oe-source]');
      if (source) source.value = '';
      setStatus(chrome, command === 'newDoc' ? 'New document.' : 'Content cleared.');
      break;
    }
    case 'focusEnd':
      editor.commands.focus('end');
      break;
    case 'fullscreen': {
      if (isPreviewOpen(shell)) closePreviewDialog(asPreviewChrome(chrome));
      const on = shell.dataset.fullscreen === 'true';
      shell.dataset.fullscreen = on ? 'false' : 'true';
      setStatus(chrome, on ? 'Exited fullscreen.' : 'Fullscreen on. Press Esc or View → Fullscreen again.');
      break;
    }
    case 'copyHtml': {
      const html = currentHtml(chrome);
      void navigator.clipboard?.writeText(html).then(
        () => setStatus(chrome, 'HTML copied to clipboard.'),
        () => setStatus(chrome, html.slice(0, 120) + (html.length > 120 ? '…' : '')),
      );
      break;
    }
    case 'downloadHtml': {
      const blob = new Blob([currentHtml(chrome)], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'openedit-document.html';
      a.click();
      URL.revokeObjectURL(url);
      setStatus(chrome, 'Downloaded openedit-document.html');
      break;
    }
    case 'showHtmlStats': {
      const html = currentHtml(chrome);
      setStatus(chrome, `HTML length: ${html.length.toLocaleString()} characters`);
      break;
    }
    case 'about':
      setStatus(chrome, 'OpenEdit — open-source rich text editor. TipTap bundled. MIT. Plugin API enabled.');
      break;
    case 'keyboardTips':
      setStatus(
        chrome,
        'Rich/HTML: Ctrl+Shift+R / H · Print: Ctrl+P · / slash · @ mentions · Ctrl+F find · Esc closes dialogs',
      );
      break;
    case 'link': {
      chrome.linkDialog.open(undefined, {
        setStatus: (message, tone) => setStatus(chrome, message, tone),
      });
      break;
    }
    case 'image': {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        void chrome.imageUpload(file)
          .then((src) => {
            if (!isSafeImageSrc(src)) throw new Error('Could not use that image.');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (editor.chain().focus() as any).setImage({ src, alt: file.name }).run();
          })
          .catch((error: unknown) => {
            const err = error instanceof Error ? error : new Error('Could not load image.');
            setStatus(chrome, err.message, 'error');
            onError?.(err);
          });
      };
      input.click();
      break;
    }
    default:
      break;
  }
}

function closeMenus(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-oe-menu-panel]').forEach((panel) => {
    panel.hidden = true;
  });
  root.querySelectorAll<HTMLElement>('[data-oe-menu]').forEach((btn) => {
    btn.setAttribute('aria-expanded', 'false');
  });
}

function wireChrome(chrome: ShellChrome): () => void {
  const { editor, shell: root } = chrome;

  const onClick = (event: Event) => {
    const target = event.target as HTMLElement;

    const menuBtn = target.closest<HTMLElement>('[data-oe-menu]');
    if (menuBtn && root.contains(menuBtn)) {
      event.preventDefault();
      const id = menuBtn.dataset.oeMenu;
      const panel = id
        ? root.querySelector<HTMLElement>(`[data-oe-menu-panel="${id}"]`)
        : null;
      const wasOpen = Boolean(panel && !panel.hidden);
      closeMenus(root);
      if (panel && !wasOpen) {
        panel.hidden = false;
        menuBtn.setAttribute('aria-expanded', 'true');
      }
      return;
    }

    const cmdEl = target.closest<HTMLElement>('[data-oe-cmd]');
    if (cmdEl && root.contains(cmdEl)) {
      const command = cmdEl.dataset.oeCmd;
      closeMenus(root);
      if (command) runChromeCommand(chrome, command);
      return;
    }

    if (!target.closest('.oe-menu')) closeMenus(root);
  };

  const onDocPointer = (event: Event) => {
    if (!root.contains(event.target as Node)) closeMenus(root);
  };

  const onKey = (event: KeyboardEvent) => {
    const mod = event.ctrlKey || event.metaKey;
    if (mod && event.shiftKey && event.key.toLowerCase() === 'h') {
      event.preventDefault();
      setViewMode(chrome, 'html');
      return;
    }
    if (mod && event.shiftKey && event.key.toLowerCase() === 'r') {
      event.preventDefault();
      setViewMode(chrome, 'rich');
      return;
    }
    if (mod && !event.shiftKey && event.key.toLowerCase() === 'p') {
      const inShell =
        root.contains(event.target as Node) || root.contains(document.activeElement);
      if (!inShell) return;
      event.preventDefault();
      printDocument(asPreviewChrome(chrome));
      return;
    }
    if (event.key !== 'Escape') return;
    closeMenus(root);
    if (isPreviewOpen(root)) {
      closePreviewDialog(asPreviewChrome(chrome));
      return;
    }
    if (root.dataset.fullscreen === 'true') {
      root.dataset.fullscreen = 'false';
      setStatus(chrome, 'Exited fullscreen.');
    }
  };

  const onMenuHover = (event: Event) => {
    const btn = (event.target as HTMLElement).closest<HTMLElement>('[data-oe-menu]');
    if (!btn || !root.contains(btn)) return;
    const open = root.querySelector<HTMLElement>('[data-oe-menu][aria-expanded="true"]');
    if (!open || open === btn) return;
    const id = btn.dataset.oeMenu;
    const panel = id
      ? root.querySelector<HTMLElement>(`[data-oe-menu-panel="${id}"]`)
      : null;
    if (!panel) return;
    closeMenus(root);
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  };

  const blockSelect = root.querySelector<HTMLSelectElement>('[data-oe-block]');
  const onBlock = () => {
    if (!blockSelect) return;
    if (getViewMode(root) === 'html') {
      setStatus(chrome, 'Switch to Rich to use formatting tools.');
      return;
    }
    const value = blockSelect.value;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chain = editor.chain().focus() as any;
    if (value === 'paragraph') chain.setParagraph().run();
    else chain.setHeading({ level: Number(value) as 1 | 2 | 3 }).run();
  };

  const sync = () => {
    root.querySelectorAll<HTMLElement>('[data-oe-cmd]').forEach((el) => {
      const command = el.dataset.oeCmd;
      let pressed = false;
      if (command === 'bold') pressed = editor.isActive('bold');
      if (command === 'italic') pressed = editor.isActive('italic');
      if (command === 'underline') pressed = editor.isActive('underline');
      if (command === 'strike') pressed = editor.isActive('strike');
      if (command === 'code') pressed = editor.isActive('code');
      if (command === 'bullet') pressed = editor.isActive('bulletList');
      if (command === 'ordered') pressed = editor.isActive('orderedList');
      if (command === 'quote') pressed = editor.isActive('blockquote');
      if (command === 'codeBlock') pressed = editor.isActive('codeBlock');
      if (el.classList.contains('oe-button') || el.classList.contains('oe-menu-item')) {
        el.setAttribute('aria-pressed', pressed ? 'true' : 'false');
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const can = editor.can() as any;
      if (command === 'undo') el.toggleAttribute('disabled', !can.undo());
      if (command === 'redo') el.toggleAttribute('disabled', !can.redo());
    });
    if (blockSelect) {
      if (editor.isActive('heading', { level: 1 })) blockSelect.value = '1';
      else if (editor.isActive('heading', { level: 2 })) blockSelect.value = '2';
      else if (editor.isActive('heading', { level: 3 })) blockSelect.value = '3';
      else blockSelect.value = 'paragraph';
    }
  };

  const menubar = wireMenubarKeyboard(root);

  root.addEventListener('click', onClick);
  root.addEventListener('pointerover', onMenuHover);
  document.addEventListener('pointerdown', onDocPointer);
  document.addEventListener('keydown', onKey);
  blockSelect?.addEventListener('change', onBlock);
  editor.on('selectionUpdate', sync);
  editor.on('transaction', sync);
  syncViewModeUi(root);
  sync();

  return () => {
    chrome.linkDialog.destroy();
    menubar.destroy();
    root.removeEventListener('click', onClick);
    root.removeEventListener('pointerover', onMenuHover);
    document.removeEventListener('pointerdown', onDocPointer);
    document.removeEventListener('keydown', onKey);
    blockSelect?.removeEventListener('change', onBlock);
    editor.off('selectionUpdate', sync);
    editor.off('transaction', sync);
  };
}

function applyMobileClass(root: HTMLElement): () => void {
  const media = window.matchMedia('(max-width: 768px)');
  const apply = () => {
    root.classList.toggle('oe-mobile', media.matches);
    root.classList.toggle('oe-desktop', !media.matches);
  };
  apply();
  media.addEventListener('change', apply);
  return () => media.removeEventListener('change', apply);
}

/**
 * Standard HTML / JavaScript integration.
 * Uses the same `createOpenEdit` core as React, Vue, and Angular. No React dependency.
 */
export function create(options: OpenEditCreateOptions): OpenEditInstance {
  const target = resolveElement(options.element);
  if (!target) {
    throw new Error('OpenEdit.create requires a valid element or CSS selector.');
  }

  const theme = options.theme ?? 'auto';
  const withUi = options.ui !== false;
  const cleanups: Array<() => void> = [];
  const defaultPlugins = withUi ? DEFAULT_UI_PLUGINS : [];

  const preview = resolveOpenEditPlugins(
    { ...options, plugins: options.plugins },
    defaultPlugins,
  );

  let mountHost: HTMLElement = target;
  let shell: HTMLElement | null = null;

  if (withUi) {
    const menus = mergeMenus(BASE_MENUS, preview.menus);
    shell = buildShell(theme, menus, preview.toolbar, resolveBranding(options.branding));
    target.replaceChildren(shell);
    const canvas = shell.querySelector<HTMLElement>('[data-oe-canvas]');
    if (!canvas) throw new Error('OpenEdit HTML shell is missing a canvas.');
    mountHost = canvas;
    cleanups.push(applyMobileClass(shell));
  }

  const statusEl = shell?.querySelector<HTMLElement>('[data-oe-status]') ?? null;

  const instance = createOpenEdit({
    ...options,
    element: mountHost,
    theme,
    defaultPlugins,
    imageUpload: options.imageUpload ?? readFileAsDataUrl,
    onError: (error) => {
      if (statusEl) {
        statusEl.dataset.tone = 'error';
        statusEl.textContent = error.message;
      }
      options.onError?.(error);
    },
  });

  if (shell) {
    const editor = instance.getEditor();
    cleanups.push(
      wireChrome({
        editor,
        shell,
        statusEl,
        onError: options.onError,
        imageUpload: options.imageUpload ?? readFileAsDataUrl,
        linkDialog: createLinkDialog(editor),
        runPluginCommand: (command) =>
          instance.runCommand(command, {
            setStatus: (message, tone) => {
              if (!statusEl) return;
              statusEl.dataset.tone = tone ?? 'info';
              statusEl.textContent = message;
            },
            shell,
          }),
      }),
    );
  }

  const originalDestroy = instance.destroy.bind(instance);
  return {
    ...instance,
    destroy: () => {
      cleanups.splice(0).forEach((cleanup) => cleanup());
      originalDestroy();
      if (shell) {
        shell.remove();
        shell = null;
      }
      target.replaceChildren();
    },
  };
}

/** Browser namespace: `OpenEdit.create(...)` + `OpenEdit.plugins`. */
export const OpenEdit = {
  create,
  plugins: builtInPlugins,
};
