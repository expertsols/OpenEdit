import Mention from '@tiptap/extension-mention';
import type { Editor } from '@tiptap/core';
import { PluginKey } from '@tiptap/pm/state';
import type { OpenEditOptions } from '../../editor/editorTypes';
import type { OpenEditPlugin } from '../types';
import {
  createFloatingList,
  type FloatingListHandle,
  type FloatingListItem,
} from '../suggestion/floatingList';
import {
  DEFAULT_MENTION_ITEMS,
  type MentionItem,
  type MentionItemsResolver,
  type MentionsPluginOptions,
} from './types';

const mentionPluginKey = new PluginKey('openeditMention');

async function resolveItems(
  resolver: MentionItemsResolver,
  query: string,
): Promise<MentionItem[]> {
  const result = typeof resolver === 'function' ? resolver(query) : resolver;
  const list = await Promise.resolve(result);
  const q = query.trim().toLowerCase();
  if (!q || typeof resolver === 'function') {
    return list.slice(0, 12);
  }
  return list
    .filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.detail?.toLowerCase().includes(q),
    )
    .slice(0, 12);
}

function createMentionExtension(options: MentionsPluginOptions) {
  const char = options.char ?? '@';
  const itemsResolver = options.items ?? DEFAULT_MENTION_ITEMS;
  const allowAny = options.allowAny ?? true;

  return Mention.configure({
    HTMLAttributes: {
      class: 'oe-mention',
      'data-oe-mention': 'true',
    },
    renderText({ node }) {
      return `${char}${node.attrs.label ?? node.attrs.id}`;
    },
    renderHTML({ options: mentionOptions, node }) {
      return [
        'span',
        {
          ...mentionOptions.HTMLAttributes,
          'data-id': node.attrs.id,
          'data-label': node.attrs.label,
        },
        `${char}${node.attrs.label ?? node.attrs.id}`,
      ];
    },
    suggestion: {
      char,
      pluginKey: mentionPluginKey,
      allowSpaces: false,
      items: async ({ query }) => {
        const found = await resolveItems(itemsResolver, query);
        if (found.length > 0) return found;
        if (allowAny && query.trim()) {
          const label = query.trim();
          return [{ id: label.toLowerCase().replace(/\s+/g, '-'), label }];
        }
        return [];
      },
      render: () => {
        let list: FloatingListHandle | null = null;
        let currentProps: {
          editor: Editor;
          clientRect?: (() => DOMRect | null) | null;
          command: (item: MentionItem) => void;
          items: MentionItem[];
        } | null = null;

        const select = (item: FloatingListItem) => {
          const mention = currentProps?.items.find((entry) => entry.id === item.id);
          if (!mention || !currentProps) return;
          currentProps.command(mention);
        };

        return {
          onStart(props) {
            currentProps = {
              editor: props.editor,
              clientRect: props.clientRect,
              command: props.command as (item: MentionItem) => void,
              items: props.items as MentionItem[],
            };
            list = createFloatingList({
              className: 'oe-suggest--mentions',
              label: 'Mentions',
              items: (props.items as MentionItem[]).map((item) => ({
                id: item.id,
                label: item.label,
                detail: item.detail,
                icon: '@',
              })),
              clientRect: props.clientRect,
              onSelect: select,
            });
          },
          onUpdate(props) {
            currentProps = {
              editor: props.editor,
              clientRect: props.clientRect,
              command: props.command as (item: MentionItem) => void,
              items: props.items as MentionItem[],
            };
            list?.update({
              className: 'oe-suggest--mentions',
              label: 'Mentions',
              items: (props.items as MentionItem[]).map((item) => ({
                id: item.id,
                label: item.label,
                detail: item.detail,
                icon: '@',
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
            currentProps = null;
          },
        };
      },
    },
  });
}

function readMentionOptions(options: OpenEditOptions): MentionsPluginOptions {
  return options.mentions ?? {};
}

/** Mentions plugin — type `@` to insert people/tags. */
export function createMentionsPlugin(
  overrides: MentionsPluginOptions = {},
): OpenEditPlugin {
  return {
    name: 'openedit.mentions',
    version: '0.1.0',
    extensions: ({ options }) => [
      createMentionExtension({
        ...readMentionOptions(options),
        ...overrides,
      }),
    ],
  };
}

export const mentionsPlugin = createMentionsPlugin();
