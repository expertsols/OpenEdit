export type FloatingListItem = {
  id: string;
  label: string;
  detail?: string;
  /** Optional leading glyph / emoji shown in the list. */
  icon?: string;
};

export type FloatingListProps = {
  className: string;
  label: string;
  items: FloatingListItem[];
  clientRect?: (() => DOMRect | null) | null;
  onSelect: (item: FloatingListItem) => void;
};

export type FloatingListHandle = {
  update: (props: FloatingListProps) => void;
  onKeyDown: (event: KeyboardEvent) => boolean;
  destroy: () => void;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Accessible floating list used by slash commands and mentions. */
export function createFloatingList(initial: FloatingListProps): FloatingListHandle {
  let props = initial;
  let selected = 0;

  const root = document.createElement('div');
  root.className = `oe-suggest ${props.className}`.trim();
  root.setAttribute('role', 'listbox');
  root.setAttribute('aria-label', props.label);
  document.body.appendChild(root);

  const render = (): void => {
    const items = props.items;
    if (items.length === 0) {
      root.innerHTML = `<div class="oe-suggest__empty">No matches</div>`;
      root.dataset.empty = 'true';
      position();
      return;
    }
    root.dataset.empty = 'false';
    selected = clamp(selected, 0, items.length - 1);
    root.innerHTML = items
      .map((item, index) => {
        const active = index === selected ? ' is-active' : '';
        const icon = item.icon
          ? `<span class="oe-suggest__icon" aria-hidden="true">${escapeHtml(item.icon)}</span>`
          : '';
        const detail = item.detail
          ? `<span class="oe-suggest__detail">${escapeHtml(item.detail)}</span>`
          : '';
        return `<button type="button" class="oe-suggest__item${active}" role="option" aria-selected="${
          index === selected ? 'true' : 'false'
        }" data-index="${index}">${icon}<span class="oe-suggest__label">${escapeHtml(
          item.label,
        )}</span>${detail}</button>`;
      })
      .join('');
    position();
    root.querySelector('.oe-suggest__item.is-active')?.scrollIntoView({ block: 'nearest' });
  };

  const position = (): void => {
    const rect = props.clientRect?.() ?? null;
    if (!rect) {
      root.style.visibility = 'hidden';
      return;
    }
    root.style.visibility = 'visible';
    const gap = 6;
    const width = Math.min(320, window.innerWidth - 16);
    root.style.width = `${width}px`;
    const left = clamp(rect.left, 8, window.innerWidth - width - 8);
    let top = rect.bottom + gap;
    root.style.left = `${left}px`;
    root.style.top = `${top}px`;
    const box = root.getBoundingClientRect();
    if (box.bottom > window.innerHeight - 8) {
      top = Math.max(8, rect.top - box.height - gap);
      root.style.top = `${top}px`;
    }
  };

  const onClick = (event: Event): void => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-index]');
    if (!target) return;
    const index = Number(target.dataset.index);
    const item = props.items[index];
    if (item) props.onSelect(item);
  };

  const onReposition = (): void => position();

  root.addEventListener('mousedown', (event) => event.preventDefault());
  root.addEventListener('click', onClick);
  window.addEventListener('resize', onReposition);
  window.addEventListener('scroll', onReposition, true);

  render();

  return {
    update(next) {
      props = next;
      root.className = `oe-suggest ${props.className}`.trim();
      root.setAttribute('aria-label', props.label);
      selected = 0;
      render();
    },
    onKeyDown(event) {
      if (props.items.length === 0) return false;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        selected = (selected + 1) % props.items.length;
        render();
        return true;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        selected = (selected - 1 + props.items.length) % props.items.length;
        render();
        return true;
      }
      if (event.key === 'Enter' || event.key === 'Tab') {
        event.preventDefault();
        const item = props.items[selected];
        if (item) props.onSelect(item);
        return true;
      }
      if (event.key === 'Escape') {
        return true;
      }
      return false;
    },
    destroy() {
      root.removeEventListener('click', onClick);
      window.removeEventListener('resize', onReposition);
      window.removeEventListener('scroll', onReposition, true);
      root.remove();
    },
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
