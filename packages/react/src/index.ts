import './tiptap-commands';

export { OpenEdit } from './components/Editor';
export type { OpenEditHandle } from './components/Editor';
export { clearFormatting, insertDivider, insertTable, setAlign, setBlock } from './components/commands';
export type {
  ImageUploadHandler,
  OpenEditChange,
  OpenEditInstance,
  OpenEditJSON,
  OpenEditOptions,
  OpenEditPlugin,
  OpenEditProps,
  OpenEditTheme,
} from '@openedit/core';
export { characterCountPlugin } from '@openedit/core';
