import type { OpenEditCommandContext, ResolvedOpenEditPlugins } from './types';

/**
 * Runs a plugin-registered command.
 * @returns true if a handler existed and was invoked.
 */
export function runPluginCommand(
  resolved: ResolvedOpenEditPlugins,
  name: string,
  ctx: OpenEditCommandContext,
  ...args: unknown[]
): boolean {
  const handler = resolved.commands.get(name);
  if (!handler) return false;
  void handler(ctx, ...args);
  return true;
}
