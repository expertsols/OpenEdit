import type { Editor, JSONContent } from '@tiptap/core';
import type { MentionsPluginOptions } from '../plugin/mentions/types';
import type { SlashCommandsPluginOptions } from '../plugin/slashCommands/types';
import type {
  OpenEditCommandContext,
  OpenEditContributions,
  OpenEditPlugin,
  OpenEditPluginInfo,
} from '../plugin/types';

/**
 * OpenEdit is a temporary working name. The permanent brand, package scope,
 * and repository will be chosen later.
 */
export type OpenEditTheme = 'light' | 'dark' | 'auto';

/** Structured document. This is Tiptap/ProseMirror JSON, not a second model. */
export type OpenEditJSON = JSONContent;

export type OpenEditChange = {
  json: OpenEditJSON;
  html: string;
  text: string;
};

export type OpenEditChangeListener = (change: OpenEditChange) => void;

/**
 * Turns a local image file into a URL the editor can store.
 * V1 defaults to a temporary data URL. A host app can later upload the file
 * and resolve with a remote URL. No upload server is required.
 */
export type ImageUploadHandler = (file: File) => Promise<string>;

/** Mount target: a DOM node or a CSS selector resolved at create time. */
export type OpenEditElement = HTMLElement | string;

export type OpenEditOptions = {
  /** Element (or selector) that receives the editing surface. */
  element?: OpenEditElement;
  content?: string | OpenEditJSON;
  theme?: OpenEditTheme;
  placeholder?: string;
  editable?: boolean;
  autofocus?: boolean | 'start' | 'end' | 'all' | number | null;
  ariaLabel?: string;
  imageUpload?: ImageUploadHandler;
  /**
   * User plugins merged after the built-in starter plugin.
   * Duplicate `name` values are ignored (first wins).
   */
  plugins?: OpenEditPlugin[];
  /** Configure the mentions (`@`) plugin when it is loaded. */
  mentions?: MentionsPluginOptions;
  /** Configure slash-command (`/`) items when the plugin is loaded. */
  slashCommands?: SlashCommandsPluginOptions;
  onChange?: OpenEditChangeListener;
  onError?: (error: Error) => void;
};

/**
 * Framework-neutral OpenEdit API.
 * Vanilla and React adapters wrap this instance; they do not own the document model.
 */
export type OpenEditInstance = {
  getJSON: () => OpenEditJSON;
  setJSON: (json: OpenEditJSON) => void;
  getHTML: () => string;
  setHTML: (html: string) => void;
  getText: () => string;
  setText: (text: string) => void;
  focus: (position?: 'start' | 'end' | 'all') => void;
  clear: () => void;
  undo: () => boolean;
  redo: () => boolean;
  isDestroyed: () => boolean;
  isEditable: () => boolean;
  setEditable: (editable: boolean) => void;
  on: (event: 'change', callback: OpenEditChangeListener) => () => void;
  off: (event: 'change', callback: OpenEditChangeListener) => void;
  destroy: () => void;
  /**
   * Run a plugin-registered command.
   * @returns true if a plugin handled the command.
   */
  runCommand: (
    command: string,
    extras?: Partial<OpenEditCommandContext>,
    ...args: unknown[]
  ) => boolean;
  /** Loaded plugins (name/version only). */
  getPlugins: () => OpenEditPluginInfo[];
  /** Menu/toolbar/command contributions from plugins. */
  getContributions: () => OpenEditContributions;
  /**
   * Underlying Tiptap/ProseMirror editor for UI adapters (toolbar, menus).
   * Application code should prefer the OpenEdit methods above.
   */
  getEditor: () => Editor;
};

export type OpenEditProps = {
  content?: string | OpenEditJSON;
  theme?: OpenEditTheme;
  placeholder?: string;
  editable?: boolean;
  autofocus?: boolean | 'start' | 'end' | 'all' | number | null;
  ariaLabel?: string;
  className?: string;
  imageUpload?: ImageUploadHandler;
  plugins?: OpenEditPlugin[];
  mentions?: MentionsPluginOptions;
  slashCommands?: SlashCommandsPluginOptions;
  onChange?: OpenEditChangeListener;
  onError?: (error: Error) => void;
};

export type OpenEditHandle = {
  getJSON: () => OpenEditJSON;
  setJSON: (json: OpenEditJSON) => void;
  getHTML: () => string;
  setHTML: (html: string) => void;
  getText: () => string;
  setText: (text: string) => void;
  focus: (position?: 'start' | 'end' | 'all') => void;
  clear: () => void;
  undo: () => boolean;
  redo: () => boolean;
};
