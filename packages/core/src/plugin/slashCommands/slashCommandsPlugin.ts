import { Extension } from '@tiptap/core';
import { PluginKey } from '@tiptap/pm/state';
import Suggestion, { type SuggestionOptions } from '@tiptap/suggestion';
import type { OpenEditOptions } from '../../editor/editorTypes';
import type { OpenEditPlugin } from '../types';
import {
  createFloatingList,
  type FloatingListHandle,
  type FloatingListItem,
} from '../suggestion/floatingList';
import type { SlashCommandItem, SlashCommandsPluginOptions } from './types';

export type { SlashCommandItem, SlashCommandsPluginOptions } from './types';

const slashPluginKey = new PluginKey('openeditSlashCommands');

function defaultSlashItems(): SlashCommandItem[] {
  return [
    {
      id: 'paragraph',
      label: 'Paragraph',
      icon: '¶',
      keywords: ['text', 'p'],
      command: (editor) => editor.chain().focus().setParagraph().run(),
    },
    {
      id: 'h1',
      label: 'Heading 1',
      icon: 'H1',
      keywords: ['title', 'heading'],
      command: (editor) => editor.chain().focus().setHeading({ level: 1 }).run(),
    },
    {
      id: 'h2',
      label: 'Heading 2',
      icon: 'H2',
      keywords: ['heading'],
      command: (editor) => editor.chain().focus().setHeading({ level: 2 }).run(),
    },
    {
      id: 'h3',
      label: 'Heading 3',
      icon: 'H3',
      keywords: ['heading'],
      command: (editor) => editor.chain().focus().setHeading({ level: 3 }).run(),
    },
    {
      id: 'bullet',
      label: 'Bullet list',
      icon: '•',
      keywords: ['ul', 'list'],
      command: (editor) => editor.chain().focus().toggleBulletList().run(),
    },
    {
      id: 'ordered',
      label: 'Numbered list',
      icon: '1.',
      keywords: ['ol', 'list'],
      command: (editor) => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      id: 'quote',
      label: 'Blockquote',
      icon: '“',
      keywords: ['quote'],
      command: (editor) => editor.chain().focus().toggleBlockquote().run(),
    },
    {
      id: 'codeBlock',
      label: 'Code block',
      icon: '{}',
      keywords: ['code', 'pre'],
      command: (editor) => editor.chain().focus().toggleCodeBlock().run(),
    },
    {
      id: 'divider',
      label: 'Divider',
      icon: '—',
      keywords: ['hr', 'rule'],
      command: (editor) => editor.chain().focus().setHorizontalRule().run(),
    },
    {
      id: 'table',
      label: 'Table',
      icon: '▦',
      keywords: ['grid'],
      command: (editor) =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TipTap table command typing
        (editor.chain().focus() as any)
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run(),
    },
    {
      id: 'callout',
      label: 'Callout',
      detail: 'Info box',
      icon: '!',
      keywords: ['admonition', 'aside', 'note'],
      command: (editor) =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- TipTap callout command typing
        (editor.chain().focus() as any).setCallout({ variant: 'info' }).run(),
    },
    {
      id: 'embed',
      label: 'Embed',
      detail: 'YouTube / Vimeo / URL',
      icon: '▶',
      keywords: ['youtube', 'vimeo', 'video', 'iframe'],
      command: (editor) => {
        const dialog = (
          editor.storage as {
            openeditEmbedDialog?: { open: (prefill?: string) => void };
          }
        ).openeditEmbedDialog;
        dialog?.open();
      },
    },
  ];
}

function filterItems(items: SlashCommandItem[], query: string): SlashCommandItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter((item) => {
    const hay = [item.id, item.label, item.detail, ...(item.keywords ?? [])]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

function createSlashExtension(options: SlashCommandsPluginOptions) {
  return Extension.create({
    name: 'openeditSlashCommands',

    addOptions() {
      return {
        suggestion: {
          char: '/',
          pluginKey: slashPluginKey,
          allowSpaces: false,
          startOfLine: false,
          items: ({ query, editor }) => {
            const source =
              typeof options.items === 'function'
                ? options.items(query, editor)
                : options.items ?? defaultSlashItems();
            return filterItems(source, query).slice(0, 12);
          },
          command: ({ editor, range, props }) => {
            const item = props as SlashCommandItem;
            editor.chain().focus().deleteRange(range).run();
            item.command(editor);
          },
          render: () => {
            let list: FloatingListHandle | null = null;
            let current: {
              items: SlashCommandItem[];
              command: (item: SlashCommandItem) => void;
            } | null = null;

            const select = (item: FloatingListItem) => {
              const match = current?.items.find((entry) => entry.id === item.id);
              if (!match || !current) return;
              current.command(match);
            };

            return {
              onStart(props) {
                current = {
                  items: props.items as SlashCommandItem[],
                  command: props.command as (item: SlashCommandItem) => void,
                };
                list = createFloatingList({
                  className: 'oe-suggest--slash',
                  label: 'Slash commands',
                  items: (props.items as SlashCommandItem[]).map((item) => ({
                    id: item.id,
                    label: item.label,
                    detail: item.detail,
                    icon: item.icon,
                  })),
                  clientRect: props.clientRect,
                  onSelect: select,
                });
              },
              onUpdate(props) {
                current = {
                  items: props.items as SlashCommandItem[],
                  command: props.command as (item: SlashCommandItem) => void,
                };
                list?.update({
                  className: 'oe-suggest--slash',
                  label: 'Slash commands',
                  items: (props.items as SlashCommandItem[]).map((item) => ({
                    id: item.id,
                    label: item.label,
                    detail: item.detail,
                    icon: item.icon,
                  })),
                  clientRect: props.clientRect,
                  onSelect: select,
                });
              },
              onKeyDown(props) {
                if (props.event.key === 'Escape') {
                  list?.destroy();
                  list = null;
                  return true;
                }
                return list?.onKeyDown(props.event) ?? false;
              },
              onExit() {
                list?.destroy();
                list = null;
                current = null;
              },
            };
          },
        } satisfies Partial<SuggestionOptions<SlashCommandItem>>,
      };
    },

    addProseMirrorPlugins() {
      return [
        Suggestion({
          editor: this.editor,
          ...this.options.suggestion,
        }),
      ];
    },
  });
}

function readSlashOptions(options: OpenEditOptions): SlashCommandsPluginOptions {
  return options.slashCommands ?? {};
}

export function createSlashCommandsPlugin(
  overrides: SlashCommandsPluginOptions = {},
): OpenEditPlugin {
  return {
    name: 'openedit.slashCommands',
    version: '0.1.0',
    extensions: ({ options }) => [
      createSlashExtension({
        ...readSlashOptions(options),
        ...overrides,
      }),
    ],
  };
}

export const slashCommandsPlugin = createSlashCommandsPlugin();
