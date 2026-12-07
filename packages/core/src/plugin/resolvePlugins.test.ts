import { describe, expect, it } from 'vitest';
import { characterCountPlugin } from './characterCountPlugin';
import { resolveOpenEditPlugins } from './resolvePlugins';
import type { OpenEditPlugin } from './types';

describe('resolveOpenEditPlugins', () => {
  it('always includes the starter plugin first', () => {
    const resolved = resolveOpenEditPlugins({});
    expect(resolved.plugins[0]?.name).toBe('openedit.starter');
    expect(resolved.extensions.length).toBeGreaterThan(0);
  });

  it('merges characterCount plugin without Tools menu items', () => {
    const resolved = resolveOpenEditPlugins({}, [characterCountPlugin]);
    expect(resolved.plugins.map((p) => p.name)).toEqual([
      'openedit.starter',
      'openedit.characterCount',
    ]);
    expect(resolved.commands.has('tools.characterCount')).toBe(false);
    expect(
      resolved.menus.some((m) =>
        m.items.some((item) => item.type === 'item' && item.id === 'characterCount'),
      ),
    ).toBe(false);
    expect(typeof characterCountPlugin.setup).toBe('function');
  });

  it('dedupes plugins by name (first wins)', () => {
    const duplicate: OpenEditPlugin = {
      ...characterCountPlugin,
      version: '9.9.9',
    };
    const resolved = resolveOpenEditPlugins(
      { plugins: [duplicate] },
      [characterCountPlugin],
    );
    expect(resolved.plugins.filter((p) => p.name === 'openedit.characterCount')).toHaveLength(1);
    // extras register before options.plugins, so the default wins
    expect(resolved.plugins.find((p) => p.name === 'openedit.characterCount')?.version).toBe('0.1.0');
  });
});
