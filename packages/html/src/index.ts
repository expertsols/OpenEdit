import '../../core/src/styles/theme.css';
import '../../core/src/styles/editor.css';
import '../../core/src/styles/toolbar.css';
import '../../core/src/styles/mobile.css';

export { create, OpenEdit, builtInPlugins } from './create';
export type { OpenEditCreateOptions } from './create';
export type {
  ImageUploadHandler,
  OpenEditChange,
  OpenEditInstance,
  OpenEditJSON,
  OpenEditOptions,
  OpenEditPlugin,
  OpenEditTheme,
} from '@openedit/core';
export {
  calloutsPlugin,
  characterCountPlugin,
  embedsPlugin,
  findReplacePlugin,
  mentionsPlugin,
  slashCommandsPlugin,
} from '@openedit/core';
