import type { Editor, Extensions } from '@tiptap/core';
import type { OpenEditOptions } from '../editor/editorTypes';

/** Built-in menubar slots (plugins may also contribute new menu ids). */
export type OpenEditMenuId =
  | 'file'
  | 'edit'
  | 'view'
  | 'insert'
  | 'format'
  | 'tools'
  | 'table'
  | 'help'
  | (string & {});

export type OpenEditMenuItem =
  | {
      type: 'item';
      id: string;
      label: string;
      command: string;
      shortcut?: string;
    }
  | { type: 'separator'; id?: string };

export type OpenEditMenuContribution = {
  menu: OpenEditMenuId;
  items: OpenEditMenuItem[];
  /** Append (default) or prepend items within that menu. */
  position?: 'start' | 'end';
};

export type OpenEditToolbarContribution = {
  id: string;
  label: string;
  command: string;
  /** Visual for Standard HTML toolbar buttons (HTML string). */
  iconHtml?: string;
  group?: string;
};

export type OpenEditCommandContext = {
  editor: Editor;
  getHTML: () => string;
  getText: () => string;
  getJSON: () => unknown;
  setStatus?: (message: string, tone?: 'info' | 'error') => void;
  shell?: HTMLElement | null;
  onError?: (error: Error) => void;
};

export type OpenEditCommandHandler = (
  ctx: OpenEditCommandContext,
  ...args: unknown[]
) => void | boolean | Promise<void>;

export type OpenEditPlugin = {
  /** Unique id, e.g. `openedit.characterCount`. */
  name: string;
  version?: string;
  /**
   * TipTap extensions contributed by this plugin.
   * Prefer a static list; use a factory only when options are required.
   */
  extensions?:
    | Extensions
    | ((ctx: { options: OpenEditOptions }) => Extensions);
  /** Named commands invokable via `instance.runCommand(name)`. */
  commands?: Record<string, OpenEditCommandHandler>;
  menus?: OpenEditMenuContribution[];
  toolbar?: OpenEditToolbarContribution[];
  /** Optional setup; return a disposer for destroy. */
  setup?: (ctx: {
    editor: Editor;
    options: OpenEditOptions;
  }) => void | (() => void);
};

export type OpenEditPluginInfo = {
  name: string;
  version?: string;
};

export type OpenEditContributions = {
  menus: OpenEditMenuContribution[];
  toolbar: OpenEditToolbarContribution[];
  commands: string[];
};

export type ResolvedOpenEditPlugins = {
  plugins: OpenEditPlugin[];
  extensions: Extensions;
  commands: Map<string, OpenEditCommandHandler>;
  menus: OpenEditMenuContribution[];
  toolbar: OpenEditToolbarContribution[];
  setupDisposers: Array<() => void>;
};
