import type { Editor } from '@tiptap/core';
import { sanitizeHtml } from '../extensions/clipboard/sanitize';
import { sanitizeDocument } from '../extensions/document/sanitizeDocument';
import {
  disposePluginSetup,
  runPluginCommand,
  runPluginSetup,
  type OpenEditCommandContext,
  type OpenEditPlugin,
} from '../plugin';
import { createOpenEditEngineWithPlugins } from './editorConfig';
import { resolveElement } from './resolveElement';
import type { OpenEditChangeListener, OpenEditInstance, OpenEditJSON, OpenEditOptions } from './editorTypes';

function destroyedError(): Error {
  return new Error('OpenEdit has been destroyed.');
}

/** Replace the document with plain text, one paragraph per line. */
export function textToDocument(text: string): OpenEditJSON {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  return {
    type: 'doc',
    content: lines.map((line) => ({
      type: 'paragraph',
      content: line.length > 0 ? [{ type: 'text', text: line }] : [],
    })),
  };
}

export type CreateOpenEditInternalOptions = OpenEditOptions & {
  /** Extra plugins prepended after starter (used by HTML shell defaults). */
  defaultPlugins?: OpenEditPlugin[];
};

/**
 * Framework-neutral OpenEdit core.
 * Mounts a Tiptap/ProseMirror editing surface. Does not depend on React.
 * React and Vanilla adapters wrap this API.
 */
export function createOpenEdit(options: CreateOpenEditInternalOptions): OpenEditInstance {
  const mount = resolveElement(options.element ?? null);
  if (options.element && !mount) {
    throw new Error('OpenEdit could not resolve the mount element or selector.');
  }

  const listeners = new Set<OpenEditChangeListener>();
  const { editor: engine, resolved } = createOpenEditEngineWithPlugins(
    {
      ...options,
      element: mount ?? undefined,
      onChange: (change) => {
        options.onChange?.(change);
        listeners.forEach((listener) => listener(change));
      },
    },
    options.defaultPlugins ?? [],
  );

  runPluginSetup(resolved, engine, options);

  if (mount) {
    mount.dataset.theme = options.theme ?? 'auto';
    mount.classList.add('oe-engine');
  }

  let destroyed = false;
  const live = (): Editor => {
    if (destroyed) throw destroyedError();
    return engine;
  };

  const baseCommandContext = (): OpenEditCommandContext => ({
    editor: live(),
    getHTML: () => live().getHTML(),
    getText: () => live().getText(),
    getJSON: () => live().getJSON(),
    onError: options.onError,
  });

  const on: OpenEditInstance['on'] = (event, callback) => {
    if (event !== 'change') {
      throw new Error(`Unsupported OpenEdit event: ${String(event)}`);
    }
    listeners.add(callback);
    return () => {
      listeners.delete(callback);
    };
  };

  return {
    getJSON: () => live().getJSON(),
    setJSON: (json: OpenEditJSON) => {
      live().commands.setContent(sanitizeDocument(json));
    },
    getHTML: () => live().getHTML(),
    setHTML: (html: string) => {
      live().commands.setContent(sanitizeHtml(html));
    },
    getText: () => live().getText(),
    setText: (text: string) => {
      live().commands.setContent(textToDocument(text));
    },
    focus: (position) => {
      live().commands.focus(position ?? null);
    },
    clear: () => {
      live().commands.clearContent(true);
    },
    undo: () => live().commands.undo(),
    redo: () => live().commands.redo(),
    isDestroyed: () => destroyed || engine.isDestroyed,
    isEditable: () => live().isEditable,
    setEditable: (editable: boolean) => {
      live().setEditable(editable);
    },
    on,
    off: (event, callback) => {
      if (event !== 'change') {
        throw new Error(`Unsupported OpenEdit event: ${String(event)}`);
      }
      listeners.delete(callback);
    },
    runCommand: (command, extras, ...args) => {
      const ctx: OpenEditCommandContext = {
        ...baseCommandContext(),
        ...extras,
        editor: live(),
      };
      return runPluginCommand(resolved, command, ctx, ...args);
    },
    getPlugins: () =>
      resolved.plugins.map((plugin) => ({
        name: plugin.name,
        version: plugin.version,
      })),
    getContributions: () => ({
      menus: resolved.menus,
      toolbar: resolved.toolbar,
      commands: [...resolved.commands.keys()],
    }),
    destroy: () => {
      if (destroyed) return;
      destroyed = true;
      listeners.clear();
      disposePluginSetup(resolved);
      engine.destroy();
    },
    getEditor: () => live(),
  };
}
