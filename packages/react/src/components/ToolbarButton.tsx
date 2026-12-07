import type { ReactNode } from 'react';

export function keepSelection(event: { preventDefault: () => void }): void {
  event.preventDefault();
}

export function modKey(): string {
  if (typeof navigator === 'undefined') return 'Ctrl';
  return /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'Cmd' : 'Ctrl';
}

type ToolbarButtonProps = {
  label: string;
  shortcut?: string;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
};

export function ToolbarButton({ label, shortcut, pressed, disabled, onClick, children }: ToolbarButtonProps) {
  const title = shortcut ? `${label} (${shortcut})` : label;
  return (
    <button
      type="button"
      className="oe-button"
      aria-label={label}
      aria-pressed={pressed === undefined ? undefined : pressed}
      aria-keyshortcuts={shortcut?.replace(modKey(), 'Control')}
      title={title}
      disabled={disabled}
      onMouseDown={keepSelection}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function ToolbarGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="oe-group" role="group" aria-label={label}>
      {children}
    </div>
  );
}

export function ToolbarSeparator() {
  return <span className="oe-separator" role="separator" aria-orientation="vertical" />;
}
