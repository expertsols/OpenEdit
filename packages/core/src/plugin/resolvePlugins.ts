import type { Extensions } from '@tiptap/core';
import type { OpenEditOptions } from '../editor/editorTypes';
import { createStarterPlugin } from './starterPlugin';
import type {
  OpenEditCommandHandler,
  OpenEditMenuContribution,
  OpenEditPlugin,
  OpenEditToolbarContribution,
  ResolvedOpenEditPlugins,
} from './types';

function asExtensions(
  plugin: OpenEditPlugin,
  options: OpenEditOptions,
): Extensions {
  const value = plugin.extensions;
  if (!value) return [];
  return typeof value === 'function' ? value({ options }) : value;
}

/**
 * Merges the built-in starter plugin with user plugins.
 * Duplicate plugin names: first registration wins (starter, then options.plugins order).
 */
export function resolveOpenEditPlugins(
  options: OpenEditOptions,
  extras: OpenEditPlugin[] = [],
): ResolvedOpenEditPlugins {
  const starter = createStarterPlugin({
    placeholder: options.placeholder,
    imageUpload: options.imageUpload,
    onError: options.onError,
  });

  const incoming = [starter, ...extras, ...(options.plugins ?? [])];
  const seen = new Set<string>();
  const plugins: OpenEditPlugin[] = [];

  for (const plugin of incoming) {
    if (!plugin?.name) continue;
    if (seen.has(plugin.name)) continue;
    seen.add(plugin.name);
    plugins.push(plugin);
  }

  const extensions: Extensions = [];
  const commands = new Map<string, OpenEditCommandHandler>();
  const menus: OpenEditMenuContribution[] = [];
  const toolbar: OpenEditToolbarContribution[] = [];

  for (const plugin of plugins) {
    extensions.push(...asExtensions(plugin, options));
    if (plugin.commands) {
      for (const [name, handler] of Object.entries(plugin.commands)) {
        if (!commands.has(name)) commands.set(name, handler);
      }
    }
    if (plugin.menus?.length) menus.push(...plugin.menus);
    if (plugin.toolbar?.length) toolbar.push(...plugin.toolbar);
  }

  return {
    plugins,
    extensions,
    commands,
    menus,
    toolbar,
    setupDisposers: [],
  };
}

/** Run plugin `setup` hooks after the TipTap editor exists. */
export function runPluginSetup(
  resolved: ResolvedOpenEditPlugins,
  editor: import('@tiptap/core').Editor,
  options: OpenEditOptions,
): void {
  for (const plugin of resolved.plugins) {
    if (!plugin.setup) continue;
    const dispose = plugin.setup({ editor, options });
    if (typeof dispose === 'function') resolved.setupDisposers.push(dispose);
  }
}

export function disposePluginSetup(resolved: ResolvedOpenEditPlugins): void {
  while (resolved.setupDisposers.length) {
    const dispose = resolved.setupDisposers.pop();
    try {
      dispose?.();
    } catch {
      /* ignore plugin dispose errors */
    }
  }
}
