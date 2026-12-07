import { afterEach, describe, expect, it } from 'vitest';
import { createFocusTrap } from './focusTrap';

describe('createFocusTrap', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('cycles Tab between focusable controls', () => {
    const root = document.createElement('div');
    const first = document.createElement('button');
    first.textContent = 'First';
    const last = document.createElement('button');
    last.textContent = 'Last';
    root.append(first, last);
    document.body.appendChild(root);

    const trap = createFocusTrap(root);
    first.focus();
    trap.activate();

    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true });
    last.focus();
    document.dispatchEvent(tab);
    expect(document.activeElement).toBe(first);

    const shiftTab = new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey: true,
      bubbles: true,
    });
    first.focus();
    document.dispatchEvent(shiftTab);
    expect(document.activeElement).toBe(last);

    trap.deactivate({ restore: false });
  });
});
