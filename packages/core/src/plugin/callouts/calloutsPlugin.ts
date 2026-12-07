import type { OpenEditPlugin } from '../types';
import { Callout, type CalloutVariant } from './calloutExtension';

function insertCallout(variant: CalloutVariant) {
  return (ctx: { editor: import('@tiptap/core').Editor }) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ok = (ctx.editor.chain().focus() as any).setCallout({ variant }).run();
    return Boolean(ok);
  };
}

export const calloutsPlugin: OpenEditPlugin = {
  name: 'openedit.callouts',
  version: '0.1.0',
  extensions: [Callout],
  commands: {
    'insert.callout': insertCallout('info'),
    'insert.callout.info': insertCallout('info'),
    'insert.callout.note': insertCallout('note'),
    'insert.callout.success': insertCallout('success'),
    'insert.callout.warning': insertCallout('warning'),
    'insert.callout.danger': insertCallout('danger'),
  },
  menus: [
    {
      menu: 'insert',
      items: [
        { type: 'separator', id: 'callout-sep' },
        { type: 'item', id: 'callout-info', label: 'Callout: Info', command: 'insert.callout.info' },
        { type: 'item', id: 'callout-warning', label: 'Callout: Warning', command: 'insert.callout.warning' },
        { type: 'item', id: 'callout-danger', label: 'Callout: Danger', command: 'insert.callout.danger' },
      ],
    },
  ],
};
