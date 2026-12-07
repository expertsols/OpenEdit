import './styles/theme.css';
import './styles/editor.css';
import './styles/toolbar.css';
import './styles/mobile.css';

export { createOpenEdit, textToDocument } from './editor/createEditor';
export type { CreateOpenEditInternalOptions } from './editor/createEditor';
export {
  createOpenEditEngine,
  createOpenEditEngineWithPlugins,
  editorAttributes,
  prepareContent,
} from './editor/editorConfig';
export { resolveElement } from './editor/resolveElement';
export { readChange } from './editor/readChange';
export type {
  ImageUploadHandler,
  OpenEditChange,
  OpenEditChangeListener,
  OpenEditElement,
  OpenEditHandle,
  OpenEditInstance,
  OpenEditJSON,
  OpenEditOptions,
  OpenEditProps,
  OpenEditTheme,
} from './editor/editorTypes';
export { createExtensions } from './extensions';
export type { CreateExtensionsOptions } from './extensions';
export {
  CALLOUT_VARIANTS,
  Callout,
  calloutsPlugin,
  characterCountPlugin,
  createMentionsPlugin,
  createSlashCommandsPlugin,
  createStarterPlugin,
  DEFAULT_MENTION_ITEMS,
  disposePluginSetup,
  Embed,
  embedsPlugin,
  findReplacePlugin,
  isSafeEmbedSrc,
  mentionsPlugin,
  parseEmbedUrl,
  resolveOpenEditPlugins,
  runPluginCommand,
  runPluginSetup,
  slashCommandsPlugin,
} from './plugin';
export type {
  CalloutVariant,
  EmbedProvider,
  MentionItem,
  MentionItemsResolver,
  MentionsPluginOptions,
  OpenEditCommandContext,
  OpenEditCommandHandler,
  OpenEditContributions,
  OpenEditMenuContribution,
  OpenEditMenuId,
  OpenEditMenuItem,
  OpenEditPlugin,
  OpenEditPluginInfo,
  OpenEditToolbarContribution,
  ParsedEmbed,
  ResolvedOpenEditPlugins,
  SlashCommandItem,
  SlashCommandsPluginOptions,
} from './plugin';
export { sanitizeHtml } from './extensions/clipboard/sanitize';
export { insertPlainText } from './extensions/clipboard/plainText';
export {
  readFileAsDataUrl,
  assertImageFile,
  imageMimeType,
  MAX_IMAGE_BYTES,
} from './extensions/image/imageUpload';
export { isSafeUrl, normalizeUrl, isSafeImageSrc } from './extensions/link/url';
export { sanitizeDocument } from './extensions/document/sanitizeDocument';
export { toPrettyJson } from './serialization/json';
export { htmlFragment, downloadTextFile } from './serialization/html';
export { createFocusTrap } from './dom/focusTrap';
export type { FocusTrap } from './dom/focusTrap';
