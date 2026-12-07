import type { Editor } from '@tiptap/core';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import type { Node as ProseMirrorNode } from '@tiptap/pm/model';
import { createFocusTrap } from '../../dom/focusTrap';

export type FindReplaceController = {
  open: () => void;
  close: () => void;
  destroy: () => void;
};

type Match = { from: number; to: number };

const findReplaceKey = new PluginKey('openeditFindReplaceDecorations');

function collectTextMatches(
  doc: ProseMirrorNode,
  query: string,
  caseSensitive: boolean,
): Match[] {
  if (!query) return [];
  const matches: Match[] = [];
  const needle = caseSensitive ? query : query.toLowerCase();

  doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return;
    const hay = caseSensitive ? node.text : node.text.toLowerCase();
    let start = 0;
    while (start <= hay.length) {
      const index = hay.indexOf(needle, start);
      if (index === -1) break;
      matches.push({ from: pos + index, to: pos + index + query.length });
      start = index + Math.max(1, query.length);
    }
  });

  return matches;
}

function createDecorationsPlugin(getMatches: () => Match[]): Plugin {
  return new Plugin({
    key: findReplaceKey,
    props: {
      decorations(state) {
        const matches = getMatches();
        if (!matches.length) return null;
        return DecorationSet.create(
          state.doc,
          matches.map((match, index) =>
            Decoration.inline(match.from, match.to, {
              class:
                index === 0
                  ? 'oe-find-match oe-find-match--active'
                  : 'oe-find-match',
            }),
          ),
        );
      },
    },
  });
}

/** Mount a production find & replace dialog bound to a TipTap editor. */
export function createFindReplaceUi(editor: Editor): FindReplaceController {
  let matches: Match[] = [];
  let activeIndex = 0;
  let open = false;

  const decorationsPlugin = createDecorationsPlugin(() => {
    if (!open || matches.length === 0) return [];
    const ordered = [...matches];
    if (activeIndex > 0 && activeIndex < ordered.length) {
      const [active] = ordered.splice(activeIndex, 1);
      if (active) ordered.unshift(active);
    }
    return ordered;
  });

  editor.registerPlugin(decorationsPlugin);

  const root = document.createElement('div');
  root.className = 'oe-findreplace';
  root.hidden = true;
  root.innerHTML = `
    <div class="oe-findreplace__panel" role="dialog" aria-modal="true" aria-label="Find and replace">
      <div class="oe-findreplace__row">
        <label class="oe-findreplace__field">
          <span class="oe-sr">Find</span>
          <input type="search" data-oe-find placeholder="Find" autocomplete="off" />
        </label>
        <label class="oe-findreplace__field">
          <span class="oe-sr">Replace</span>
          <input type="text" data-oe-replace placeholder="Replace" autocomplete="off" />
        </label>
      </div>
      <div class="oe-findreplace__row oe-findreplace__row--actions">
        <label class="oe-findreplace__check">
          <input type="checkbox" data-oe-case />
          <span>Match case</span>
        </label>
        <span class="oe-findreplace__count" data-oe-count role="status" aria-live="polite" aria-atomic="true"></span>
        <div class="oe-findreplace__buttons" role="group" aria-label="Find and replace actions">
          <button type="button" class="oe-text-button" data-oe-prev>Previous match</button>
          <button type="button" class="oe-text-button" data-oe-next>Next match</button>
          <button type="button" class="oe-text-button" data-oe-replace-one>Replace</button>
          <button type="button" class="oe-text-button oe-text-button-primary" data-oe-replace-all>Replace all</button>
          <button type="button" class="oe-text-button" data-oe-close aria-label="Close find and replace">Close</button>
        </div>
      </div>
    </div>
  `;

  const host =
    editor.view.dom.closest('.oe-shell') ?? editor.view.dom.parentElement ?? document.body;
  host.appendChild(root);
  const trap = createFocusTrap(root);

  const findInput = root.querySelector<HTMLInputElement>('[data-oe-find]')!;
  const replaceInput = root.querySelector<HTMLInputElement>('[data-oe-replace]')!;
  const caseInput = root.querySelector<HTMLInputElement>('[data-oe-case]')!;
  const countEl = root.querySelector<HTMLElement>('[data-oe-count]')!;

  const refreshDecorations = (): void => {
    editor.view.dispatch(editor.state.tr);
  };

  const updateCount = (): void => {
    if (!matches.length) {
      countEl.textContent = findInput.value ? 'No matches' : '';
      return;
    }
    countEl.textContent = `${activeIndex + 1} of ${matches.length}`;
  };

  const selectActive = (): void => {
    const match = matches[activeIndex];
    if (!match) return;
    editor.chain().focus().setTextSelection({ from: match.from, to: match.to }).run();
    const dom = editor.view.domAtPos(match.from).node;
    const el = dom instanceof Text ? dom.parentElement : (dom as HTMLElement | null);
    el?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
  };

  const runFind = (): void => {
    matches = collectTextMatches(editor.state.doc, findInput.value, caseInput.checked);
    activeIndex = matches.length ? Math.min(activeIndex, matches.length - 1) : 0;
    updateCount();
    refreshDecorations();
    if (matches.length) selectActive();
  };

  const replaceOne = (): void => {
    const match = matches[activeIndex];
    if (!match) return;
    const replacement = replaceInput.value;
    editor
      .chain()
      .focus()
      .insertContentAt({ from: match.from, to: match.to }, replacement)
      .run();
    runFind();
  };

  const replaceAll = (): void => {
    const query = findInput.value;
    if (!query || matches.length === 0) return;
    const replacement = replaceInput.value;
    const caseSensitive = caseInput.checked;
    let { tr } = editor.state;
    const all = collectTextMatches(editor.state.doc, query, caseSensitive);
    for (let i = all.length - 1; i >= 0; i -= 1) {
      const match = all[i]!;
      tr = tr.insertText(replacement, match.from, match.to);
    }
    editor.view.dispatch(tr);
    runFind();
  };

  const onDocUpdate = (): void => {
    if (!open) return;
    runFind();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'Enter' && event.target === findInput) {
      event.preventDefault();
      if (event.shiftKey) {
        activeIndex = matches.length ? (activeIndex - 1 + matches.length) % matches.length : 0;
      } else {
        activeIndex = matches.length ? (activeIndex + 1) % matches.length : 0;
      }
      updateCount();
      refreshDecorations();
      selectActive();
    }
  };

  findInput.addEventListener('input', runFind);
  caseInput.addEventListener('change', runFind);
  root.querySelector('[data-oe-next]')?.addEventListener('click', () => {
    if (!matches.length) return;
    activeIndex = (activeIndex + 1) % matches.length;
    updateCount();
    refreshDecorations();
    selectActive();
  });
  root.querySelector('[data-oe-prev]')?.addEventListener('click', () => {
    if (!matches.length) return;
    activeIndex = (activeIndex - 1 + matches.length) % matches.length;
    updateCount();
    refreshDecorations();
    selectActive();
  });
  root.querySelector('[data-oe-replace-one]')?.addEventListener('click', replaceOne);
  root.querySelector('[data-oe-replace-all]')?.addEventListener('click', replaceAll);
  root.querySelector('[data-oe-close]')?.addEventListener('click', () => close());
  document.addEventListener('keydown', onKeyDown);
  editor.on('update', onDocUpdate);

  const openDialog = (): void => {
    open = true;
    root.hidden = false;
    const selected = editor.state.doc.textBetween(
      editor.state.selection.from,
      editor.state.selection.to,
      ' ',
    );
    if (selected && !selected.includes('\n')) findInput.value = selected;
    trap.activate();
    findInput.focus();
    findInput.select();
    runFind();
  };

  const close = (): void => {
    if (!open && root.hidden) return;
    open = false;
    trap.deactivate({ restore: false });
    root.hidden = true;
    matches = [];
    activeIndex = 0;
    updateCount();
    refreshDecorations();
    editor.commands.focus();
  };

  return {
    open: openDialog,
    close,
    destroy() {
      close();
      document.removeEventListener('keydown', onKeyDown);
      editor.off('update', onDocUpdate);
      editor.unregisterPlugin(findReplaceKey);
      root.remove();
    },
  };
}
