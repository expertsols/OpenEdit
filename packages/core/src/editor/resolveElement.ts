/** Resolve a mount target from an element or CSS selector. */
export function resolveElement(target?: HTMLElement | string | null): HTMLElement | null {
  if (!target) return null;
  if (typeof target !== 'string') return target;
  const found = document.querySelector(target);
  return found instanceof HTMLElement ? found : null;
}
