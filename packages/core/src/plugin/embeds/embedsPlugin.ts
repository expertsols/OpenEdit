import { Embed } from './embedExtension';
import { createEmbedDialog, type EmbedDialogController } from './embedDialog';
import type { OpenEditPlugin } from '../types';

type EmbedStorage = {
  openeditEmbedDialog?: EmbedDialogController;
};

export const embedsPlugin: OpenEditPlugin = {
  name: 'openedit.embeds',
  version: '0.1.0',
  extensions: [Embed],
  commands: {
    'insert.embed': (ctx) => {
      const storage = ctx.editor.storage as EmbedStorage;
      const selected = ctx.editor.state.doc.textBetween(
        ctx.editor.state.selection.from,
        ctx.editor.state.selection.to,
        ' ',
      );
      const trimmed = selected.trim();
      const prefill = /^https?:\/\//i.test(trimmed) ? trimmed : '';
      storage.openeditEmbedDialog?.open(prefill, { setStatus: ctx.setStatus });
      return true;
    },
  },
  menus: [
    {
      menu: 'insert',
      items: [
        { type: 'item', id: 'embed', label: 'Embed…', command: 'insert.embed' },
      ],
    },
  ],
  toolbar: [
    {
      id: 'embed',
      label: 'Embed',
      command: 'insert.embed',
      iconHtml: 'Embed',
      group: 'insert',
    },
  ],
  setup: ({ editor }) => {
    const dialog = createEmbedDialog(editor);
    (editor.storage as EmbedStorage).openeditEmbedDialog = dialog;
    return () => {
      dialog.destroy();
      delete (editor.storage as EmbedStorage).openeditEmbedDialog;
    };
  },
};
