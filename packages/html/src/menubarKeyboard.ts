/** APG-style menubar keyboard: open, arrows, Home/End, Esc. */

function menuButtons(menubar: HTMLElement): HTMLButtonElement[] {
  return [...menubar.querySelectorAll<HTMLButtonElement>(':scope > .oe-menubar-item > [data-oe-menu]')];
}

function panelFor(root: HTMLElement, btn: HTMLButtonElement): HTMLElement | null {
  const id = btn.dataset.oeMenu;
  if (!id) return null;
  return root.querySelector<HTMLElement>(`[data-oe-menu-panel="${id}"]`);
}

function menuItems(panel: HTMLElement): HTMLButtonElement[] {
  return [...panel.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')];
}

function setExpanded(btn: HTMLButtonElement, open: boolean): void {
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function closeAllMenus(root: HTMLElement): void {
  root.querySelectorAll<HTMLElement>('[data-oe-menu-panel]').forEach((panel) => {
    panel.hidden = true;
  });
  root.querySelectorAll<HTMLButtonElement>('[data-oe-menu]').forEach((btn) => {
    setExpanded(btn, false);
  });
}

function openMenu(
  root: HTMLElement,
  btn: HTMLButtonElement,
  focus: 'first' | 'last' | 'none' = 'none',
): void {
  const panel = panelFor(root, btn);
  if (!panel) return;
  closeAllMenus(root);
  panel.hidden = false;
  setExpanded(btn, true);
  const items = menuItems(panel);
  if (focus === 'first') items[0]?.focus();
  else if (focus === 'last') items[items.length - 1]?.focus();
}

function focusButton(buttons: HTMLButtonElement[], index: number): void {
  if (!buttons.length) return;
  const next = ((index % buttons.length) + buttons.length) % buttons.length;
  buttons.forEach((btn, i) => {
    btn.tabIndex = i === next ? 0 : -1;
  });
  buttons[next]?.focus();
}

function syncRovingTabindex(buttons: HTMLButtonElement[], active?: HTMLButtonElement | null): void {
  if (!buttons.length) return;
  const current =
    active && buttons.includes(active)
      ? active
      : buttons.find((btn) => btn.getAttribute('aria-expanded') === 'true') ?? buttons[0]!;
  buttons.forEach((btn) => {
    btn.tabIndex = btn === current ? 0 : -1;
  });
}

export type MenubarController = {
  closeMenus: () => void;
  destroy: () => void;
};

/**
 * Wires keyboard navigation for the Standard HTML menubar.
 * Click/hover open behavior stays in the shell; this owns Tab/arrow/Esc semantics.
 */
export function wireMenubarKeyboard(root: HTMLElement): MenubarController {
  const menubar = root.querySelector<HTMLElement>('[role="menubar"]');
  if (!menubar) {
    return { closeMenus: () => closeAllMenus(root), destroy() {} };
  }

  const buttons = () => menuButtons(menubar);
  syncRovingTabindex(buttons());

  buttons().forEach((btn) => {
    const id = btn.dataset.oeMenu;
    if (!id) return;
    btn.setAttribute('role', 'menuitem');
    btn.setAttribute('aria-haspopup', 'true');
    if (!btn.hasAttribute('aria-expanded')) btn.setAttribute('aria-expanded', 'false');
    const panel = panelFor(root, btn);
    if (panel) {
      const panelId = panel.id || `oe-menu-${id}`;
      panel.id = panelId;
      btn.setAttribute('aria-controls', panelId);
    }
  });

  const onMenubarKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (!target || !menubar.contains(target)) return;

    const btns = buttons();
    const btn = target.closest<HTMLButtonElement>('[data-oe-menu]');
    const panel = target.closest<HTMLElement>('[data-oe-menu-panel]');

    if (btn && menubar.contains(btn) && !panel) {
      const index = btns.indexOf(btn);
      if (index < 0) return;

      switch (event.key) {
        case 'ArrowRight':
          event.preventDefault();
          closeAllMenus(root);
          focusButton(btns, index + 1);
          return;
        case 'ArrowLeft':
          event.preventDefault();
          closeAllMenus(root);
          focusButton(btns, index - 1);
          return;
        case 'Home':
          event.preventDefault();
          closeAllMenus(root);
          focusButton(btns, 0);
          return;
        case 'End':
          event.preventDefault();
          closeAllMenus(root);
          focusButton(btns, btns.length - 1);
          return;
        case 'ArrowDown':
        case 'Enter':
        case ' ':
          event.preventDefault();
          openMenu(root, btn, 'first');
          return;
        case 'ArrowUp':
          event.preventDefault();
          openMenu(root, btn, 'last');
          return;
        case 'Escape':
          if (btn.getAttribute('aria-expanded') === 'true') {
            event.preventDefault();
            closeAllMenus(root);
            btn.focus();
          }
          return;
        default:
          return;
      }
    }

    if (!panel || panel.hidden) return;
    const owner = btns.find((b) => panelFor(root, b) === panel);
    if (!owner) return;
    const items = menuItems(panel);
    const item = target.closest<HTMLButtonElement>('[role="menuitem"]');
    const itemIndex = item ? items.indexOf(item) : -1;
    const ownerIndex = btns.indexOf(owner);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (items.length) {
          const next = itemIndex < 0 ? 0 : (itemIndex + 1) % items.length;
          items[next]?.focus();
        }
        return;
      case 'ArrowUp':
        event.preventDefault();
        if (items.length) {
          const next = itemIndex < 0 ? items.length - 1 : (itemIndex - 1 + items.length) % items.length;
          items[next]?.focus();
        }
        return;
      case 'Home':
        event.preventDefault();
        items[0]?.focus();
        return;
      case 'End':
        event.preventDefault();
        items[items.length - 1]?.focus();
        return;
      case 'ArrowRight': {
        event.preventDefault();
        const nextBtn = btns[(ownerIndex + 1) % btns.length];
        if (!nextBtn) return;
        openMenu(root, nextBtn, 'first');
        syncRovingTabindex(btns, nextBtn);
        return;
      }
      case 'ArrowLeft': {
        event.preventDefault();
        const prevBtn = btns[(ownerIndex - 1 + btns.length) % btns.length];
        if (!prevBtn) return;
        openMenu(root, prevBtn, 'first');
        syncRovingTabindex(btns, prevBtn);
        return;
      }
      case 'Escape':
        event.preventDefault();
        closeAllMenus(root);
        syncRovingTabindex(btns, owner);
        owner.focus();
        return;
      case 'Tab':
        closeAllMenus(root);
        return;
      default:
        return;
    }
  };

  const onFocusIn = (event: FocusEvent) => {
    const btn = (event.target as HTMLElement | null)?.closest?.<HTMLButtonElement>('[data-oe-menu]');
    if (btn && menubar.contains(btn)) syncRovingTabindex(buttons(), btn);
  };

  menubar.addEventListener('keydown', onMenubarKeyDown);
  menubar.addEventListener('focusin', onFocusIn);

  return {
    closeMenus: () => closeAllMenus(root),
    destroy() {
      menubar.removeEventListener('keydown', onMenubarKeyDown);
      menubar.removeEventListener('focusin', onFocusIn);
    },
  };
}
