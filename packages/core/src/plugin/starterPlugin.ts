import { createExtensions, type CreateExtensionsOptions } from '../extensions';
import type { OpenEditPlugin } from './types';

/** Built-in document engine plugin (StarterKit, tables, image, clipboard, …). */
export function createStarterPlugin(
  options: CreateExtensionsOptions = {},
): OpenEditPlugin {
  return {
    name: 'openedit.starter',
    version: '0.1.0',
    extensions: createExtensions(options),
  };
}
