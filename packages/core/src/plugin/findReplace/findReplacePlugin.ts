import type { OpenEditPlugin } from '../types';
import { createFindReplaceUi, type FindReplaceController } from './findReplaceUi';

export const findReplacePlugin: OpenEditPlugin = {
  name: 'openedit.findReplace',
  version: '0.1.0',
  commands: {
    'tools.findReplace': (ctx) => {
      const api = (
        ctx.editor.storage as {
          openeditFindReplace?: FindReplaceController;
        }
      ).openeditFindReplace;
      api?.open();
      return true;
    },
  },
  menus: [
    {
      menu: 'edit',
      items: [
        { type: 'separator', id: 'find-sep' },
        {
          type: 'item',
          id: 'findReplace',
          label: 'Find and replace…',
          command: 'tools.findReplace',
          shortcut: 'Ctrl+H',
        },
      ],
    },
    {
      menu: 'tools',
      items: [
        {
          type: 'item',
          id: 'findReplaceTools',
          label: 'Find and replace…',
          command: 'tools.findReplace',
        },
      ],
    },
  ],
  setup: ({ editor }) => {
    const ui = createFindReplaceUi(editor);
    (
      editor.storage as { openeditFindReplace?: FindReplaceController }
    ).openeditFindReplace = ui;

    const onKey = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;
      // Ctrl/Cmd+H — find & replace (avoid browser history shortcut where possible)
      if (event.key.toLowerCase() === 'h' && !event.altKey) {
        event.preventDefault();
        ui.open();
      }
      // Ctrl/Cmd+F also opens find (browser find is suppressed while focused in editor)
      if (event.key.toLowerCase() === 'f' && !event.altKey && editor.isFocused) {
        event.preventDefault();
        ui.open();
      }
    };

    editor.view.dom.addEventListener('keydown', onKey);

    return () => {
      editor.view.dom.removeEventListener('keydown', onKey);
      ui.destroy();
      delete (editor.storage as { openeditFindReplace?: FindReplaceController })
        .openeditFindReplace;
    };
  },
};
